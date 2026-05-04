// server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/constants');
const db = require('../database');
const { sessionRedis, blacklistRedis, redisGet, redisSet, redisExists } = require('../src/lib/redis');

const authenticateToken = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json({ success: false, error: 'Authentication Required' });

  jwt.verify(token, JWT_SECRET, async (err, decodedUser) => {
    if (err) return res.status(403).json({ success: false, error: 'Invalid or Expired Token' });
    
    try {
      // 3G — Check Panic Version
      const currentPanicVersion = await sessionRedis.get('panic_version') || '0';
      if (decodedUser.pv !== undefined && String(decodedUser.pv) !== String(currentPanicVersion)) {
        return res.status(401).json({ success: false, error: 'System Lockdown: Token Invalidated' });
      }

      // 3D — Check Blacklist
      if (decodedUser.jti) {
        const isBlacklisted = await redisExists(blacklistRedis, `blacklist:${decodedUser.jti}`);
        if (isBlacklisted) {
          return res.status(401).json({ success: false, error: 'Token Revoked' });
        }
      }

      // 3B — Check Redis session
      const sessionKey = `session:${decodedUser.id}:${decodedUser.sessionId}`;
      const session = await redisGet(sessionRedis, sessionKey);
      
      if (!session) {
        return res.status(403).json({ success: false, error: 'Session Expired or Invalid' });
      }

      // Check Absolute Timeout (8 hours)
      if (Date.now() > session.absoluteExpiry) {
        return res.status(403).json({ success: false, error: 'Session Absolute Timeout Reached' });
      }

      // Sliding Expiry: Refresh lastActiveAt and extend Redis TTL
      session.lastActiveAt = new Date().toISOString();
      await redisSet(sessionRedis, sessionKey, session, 900); // Reset to 15 mins

      req.user = decodedUser;
      next();
    } catch (redisErr) {
      console.error('Auth Middleware Redis Error:', redisErr);
      return res.status(500).json({ success: false, error: 'Internal Auth Error' });
    }
  });
};

const checkBlacklist = async (req, res, next) => {
  // This is technically already integrated into authenticateToken, 
  // but keeping it separate as requested for use in other potential middlewares.
  if (req.user && req.user.jti) {
    const isBlacklisted = await redisExists(blacklistRedis, `blacklist:${req.user.jti}`);
    if (isBlacklisted) return res.status(401).json({ success: false, error: 'Token Revoked' });
  }
  next();
};

const authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: `Access Denied: ${allowedRoles.join('/')} permissions required.` });
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRole };
