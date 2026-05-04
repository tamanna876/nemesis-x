const { db } = require('../db');
const { users, activeSessions, loginLogs } = require('../db/schema');
const { eq, and, gt } = require('drizzle-orm');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/constants');
const cacheService = require('./cacheService');
const logger = require('../utils/logger');

const getUserByUsername = async (username) => {
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  return result[0] || null;
};

const { sessionRedis, redisSet, redisGet, redisDel } = require('../src/lib/redis');

const ROLE_SESSION_LIMITS = {
  'super_admin': 2,
  'admin': 3,
  'analyst': 5,
  'read_only': 2,
  'user': 2 // Default
};

const createSession = async (user, ip, deviceInfo, riskScore) => {
  // 3F — Enforce Concurrent Session Limits
  const sessionKeys = await sessionRedis.keys(`session:${user.id}:*`);
  const limit = ROLE_SESSION_LIMITS[user.role] || 2;

  if (sessionKeys.length >= limit) {
    // Find oldest session to evict
    const sessions = [];
    for (const key of sessionKeys) {
      const data = await redisGet(sessionRedis, key);
      if (data) sessions.push({ key, ...data });
    }
    
    // Sort by loginAt
    sessions.sort((a, b) => new Date(a.loginAt) - new Date(b.loginAt));
    
    const sessionsToEvict = sessions.slice(0, sessions.length - limit + 1);
    for (const s of sessionsToEvict) {
      await redisDel(sessionRedis, s.key);
      // Optional: Add to blacklist for immediate revocation
      if (s.jti) {
        const { blacklistRedis } = require('../src/lib/redis');
        await redisSet(blacklistRedis, `blacklist:${s.jti}`, { userId: user.id, reason: 'CONCURRENT_LIMIT_EXCEEDED' }, 900);
      }
      logger.info('SESSION_EVICTED_LIMIT', { userId: user.id, sessionId: s.sessionId });
      // TODO: Emit webhook event type 'session.evicted' (Section 8)
    }
  }

  const sessionId = crypto.randomUUID();
  const rawRefreshToken = crypto.randomBytes(64).toString('hex');
  const hashedRefreshToken = crypto.createHash('sha256').update(rawRefreshToken).digest('hex');
  
  // 3G — Get current panic version
  const panicVersion = await sessionRedis.get('panic_version') || '0';

  // Add JTI for blacklist tracking (Section 3D)
  const jti = crypto.randomUUID();
  const accessToken = jwt.sign(
    { id: user.id, username: user.username, role: user.role, sessionId, jti, pv: panicVersion },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const loginAt = new Date().toISOString();

  // 3C — Store refresh token hash in Redis
  const refreshKey = `refresh:${user.id}:${hashedRefreshToken}`;
  await redisSet(sessionRedis, refreshKey, { sessionId, createdAt: loginAt }, 7 * 24 * 60 * 60);

  // Store session in DB
  await db.insert(activeSessions).values({
    id: sessionId,
    userId: user.id,
    refreshToken: bcrypt.hashSync(rawRefreshToken, 10), // Keep bcrypt for DB persistence
    ipAddress: ip,
    deviceInfo: deviceInfo,
    riskScore: riskScore,
    expiresAt: expiresAt,
  });

  // 3B — Store session metadata in Redis
  const sessionMetadata = {
    userId: user.id,
    role: user.role,
    ip,
    userAgent: deviceInfo,
    loginAt,
    lastActiveAt: loginAt,
    sessionId,
    jti,
    absoluteExpiry: Date.now() + 8 * 60 * 60 * 1000 // 8 hours absolute timeout
  };

  await redisSet(sessionRedis, `session:${user.id}:${sessionId}`, sessionMetadata, 900); // 15 mins TTL

  // Update user stats
  await db.update(users)
    .set({
      last_login_at: new Date(),
      failed_attempts: 0,
      locked_until: null,
    })
    .where(eq(users.id, user.id));

  return { accessToken, rawRefreshToken, sessionId };
};

const recordLoginLog = async (data) => {
  await db.insert(loginLogs).values({
    userId: data.userId,
    ipAddress: data.ip,
    userAgent: data.userAgent,
    status: data.status,
    country: data.country,
    city: data.city,
    isp: data.isp,
    org: data.org,
    asInfo: data.asInfo,
    lat: data.lat,
    lon: data.lon,
    riskScore: data.riskScore,
  });
};

const handleFailedLogin = async (user, ip) => {
  if (!user) return;

  const newAttempts = (user.failed_attempts || 0) + 1;
  let lockedUntil = null;

  // 2A — Auto-Block Playbook: Block IP in Firewall if attempts >= 5
  if (newAttempts >= 5) {
    // Exponential backoff for account lockout
    const backoffMinutes = Math.pow(2, newAttempts - 5) * 15;
    lockedUntil = new Date(Date.now() + backoffMinutes * 60 * 1000);

    // Also block IP for 24 hours
    const { firewallRules } = require('../db/schema');
    await db.insert(firewallRules).values({
      type: 'IP',
      value: ip,
      reason: `Automated: Brute-force protection (${newAttempts} failed attempts)`,
    });
    
    const logger = require('../utils/logger');
    logger.alert('BRUTE_FORCE_IP_BLOCKED', { ip, username: user.username, attempts: newAttempts });
  }

  await db.update(users)
    .set({
      failed_attempts: newAttempts,
      locked_until: lockedUntil,
    })
    .where(eq(users.id, user.id));

  return { attempts: newAttempts, lockedUntil };
};

const rotateRefreshToken = async (oldSessionId, user, ip, deviceInfo, oldTokenHash) => {
  // 3C — Atomic rotation using MULTI
  const newSession = await createSession(user, ip, deviceInfo, 0);
  
  const multi = sessionRedis.multi();
  multi.del(`refresh:${user.id}:${oldTokenHash}`);
  multi.del(`session:${user.id}:${oldSessionId}`);
  await multi.exec();

  // Invalidate old session in DB
  await db.delete(activeSessions).where(eq(activeSessions.id, oldSessionId));
  
  return newSession;
};

const invalidateAllUserSessions = async (userId) => {
  const keys = await sessionRedis.keys(`session:${userId}:*`);
  const refreshKeys = await sessionRedis.keys(`refresh:${userId}:*`);
  
  if (keys.length > 0) await sessionRedis.del(...keys);
  if (refreshKeys.length > 0) await sessionRedis.del(...refreshKeys);
  
  await db.delete(activeSessions).where(eq(activeSessions.userId, userId));
  logger.alert('SECURITY_BREACH_DETECTED', { userId, reason: 'Token Reuse Attack' });
};

module.exports = { 
  getUserByUsername, 
  createSession,
  recordLoginLog,
  handleFailedLogin,
  rotateRefreshToken,
  invalidateAllUserSessions
};
