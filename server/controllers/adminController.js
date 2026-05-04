// server/controllers/adminController.js
const crypto = require('crypto');
const db = require('../database');
const logger = require('../utils/logger');
const { logAudit } = require('../utils/auditLogger');
const { sendSuccess, sendError } = require('../utils/response');
const cacheService = require('../services/cacheService');

const getLogs = (req, res, next) => {
  const query = `
    SELECT se.*, ll.lat, ll.lon, ll.country, ll.city 
    FROM security_events se
    LEFT JOIN login_logs ll ON se.ip_address = ll.ip_address
    GROUP BY se.id
    ORDER BY se.timestamp DESC 
    LIMIT 100
  `;

  db.all(query, [], (err, securityEvents) => {
    if (err) return next(err);
    db.get(`SELECT COUNT(*) as totalAttempts, SUM(CASE WHEN status = 'BLOCKED' OR status = 'GEOFENCE_BLOCK' THEN 1 ELSE 0 END) as totalBlocks, SUM(CASE WHEN status = 'FAIL' THEN 1 ELSE 0 END) as totalFails FROM login_logs`, [], (err, stats) => {
      if (err) return next(err);
      
      // Also get distinct geo locations for the heatmap
      db.all(`SELECT lat, lon, COUNT(*) as intensity FROM login_logs WHERE lat IS NOT NULL GROUP BY lat, lon`, [], (err, geoPoints) => {
        if (err) return next(err);
        sendSuccess(res, { securityEvents, stats, geoPoints });
      });
    });
  });
};

const { decrypt } = require('../utils/encryption');

const getAuditLogs = (req, res, next) => {
  db.all(`SELECT * FROM audit_trail ORDER BY timestamp DESC LIMIT 100`, [], (err, rows) => {
    if (err) return next(err);
    
    // 5D — Decrypt sensitive fields for display
    const decryptedRows = rows.map(row => ({
      ...row,
      adminUsername: decrypt(row.admin_username),
      ipAddress: decrypt(row.ip_address)
    }));
    
    sendSuccess(res, decryptedRows);
  });
};

const { sessionRedis, blacklistRedis, redisDel, redisGet, redisSet } = require('../src/lib/redis');

const getSessions = async (req, res, next) => {
  try {
    const { userId } = req.query;
    let pattern = 'session:*:*';
    if (userId) pattern = `session:${userId}:*`;

    const keys = await sessionRedis.keys(pattern);
    const sessions = [];
    
    for (const key of keys) {
      const data = await sessionRedis.get(key);
      if (data) sessions.push(JSON.parse(data));
    }

    sendSuccess(res, sessions);
  } catch (err) {
    next(err);
  }
};

const terminateSession = async (req, res, next) => {
  const { id } = req.params; // Expects sessionId
  const { userId } = req.query; 
  
  if (!userId) return sendError(res, 'userId query parameter required', 400);

  try {
    const sessionKey = `session:${userId}:${id}`;
    const sessionData = await redisGet(sessionRedis, sessionKey);

    // 3D — Blacklist Access Token if JTI exists
    if (sessionData && sessionData.jti) {
      await redisSet(blacklistRedis, `blacklist:${sessionData.jti}`, { userId, sessionId: id }, 900);
    }

    logAudit(req, 'TERMINATE_SESSION', id);
    logger.warn('SESSION_TERMINATED', { id, admin: req.user.username }, req.ip, req.user.id);
    
    await redisDel(sessionRedis, sessionKey);
    
    // Also remove refresh tokens for this session
    const refreshKeys = await sessionRedis.keys(`refresh:${userId}:*`);
    for (const rKey of refreshKeys) {
      const rData = await redisGet(sessionRedis, rKey);
      if (rData && rData.sessionId === id) {
        await sessionRedis.del(rKey);
      }
    }
    
    db.run(`DELETE FROM active_sessions WHERE id = ?`, [id], (err) => {
      if (err) return next(err);
      sendSuccess(res, { message: 'Session terminated' });
    });
  } catch (err) {
    next(err);
  }
};

const terminateAllSessions = async (req, res, next) => {
  try {
    logAudit(req, 'GLOBAL_SESSION_PURGE', 'ALL_ACTIVE');
    logger.alert('GLOBAL_PURGE', { admin: req.user.username }, req.ip, req.user.id);
    
    // 3D — Blacklist all active JTIs before purging
    const sessionKeys = await sessionRedis.keys('session:*:*');
    for (const sKey of sessionKeys) {
      const sData = await redisGet(sessionRedis, sKey);
      if (sData && sData.jti) {
        await redisSet(blacklistRedis, `blacklist:${sData.jti}`, { userId: sData.userId }, 900);
      }
    }

    await sessionRedis.flushdb();
    
    db.run(`DELETE FROM active_sessions`, (err) => {
      if (err) return next(err);
      sendSuccess(res, { message: 'All sessions cleared' });
    });
  } catch (err) {
    next(err);
  }
};

const getFirewallRules = (req, res, next) => {
  db.all(`SELECT * FROM firewall_rules ORDER BY created_at DESC`, (err, rows) => {
    if (err) return next(err);
    sendSuccess(res, rows);
  });
};

const addFirewallRule = (req, res, next) => {
  const { type, value, reason } = req.body;
  logAudit(req, 'FIREWALL_ADD', value, { type, reason });
  logger.warn('FIREWALL_ADD', { type, value, admin: req.user.username }, req.ip, req.user.id);
  db.run(`INSERT INTO firewall_rules (type, value, reason) VALUES (?, ?, ?)`, [type, value, reason], function(err) {
    if (err) return next(err);
    sendSuccess(res, { id: this.lastID, type, value, reason });
  });
};

const deleteFirewallRule = (req, res, next) => {
  logAudit(req, 'FIREWALL_REMOVE', req.params.id);
  db.run(`DELETE FROM firewall_rules WHERE id = ?`, [req.params.id], (err) => {
    if (err) return next(err);
    sendSuccess(res, { message: 'Rule removed' });
  });
};

const getWebhooks = (req, res, next) => {
  db.all(`SELECT * FROM webhooks ORDER BY created_at DESC`, (err, rows) => {
    if (err) return next(err);
    sendSuccess(res, rows);
  });
};

const addWebhook = (req, res, next) => {
  const { name, url } = req.body;
  logAudit(req, 'WEBHOOK_ADD', name, { url });
  db.run(`INSERT INTO webhooks (name, url) VALUES (?, ?)`, [name, url], function(err) {
    if (err) return next(err);
    sendSuccess(res, { id: this.lastID, name, url, active: 1 });
  });
};

const deleteWebhook = (req, res, next) => {
  logAudit(req, 'WEBHOOK_REMOVE', req.params.id);
  db.run(`DELETE FROM webhooks WHERE id = ?`, [req.params.id], (err) => {
    if (err) return next(err);
    sendSuccess(res, { message: 'Webhook removed' });
  });
};

const simulateAttack = (req, res) => {
  const { type } = req.body;
  logAudit(req, 'SIMULATE_ATTACK', type);
  const ip = '185.156.174.22'; 
  
  if (type === 'BRUTE_FORCE') {
    let count = 0;
    const interval = setInterval(() => {
      logger.warn('SIMULATED_FAIL', { username: 'admin' }, ip);
      count++;
      if (count >= 5) {
        clearInterval(interval);
        logger.alert('SIMULATED_AUTOBAN', { reason: 'Automated Lockout' }, ip);
      }
    }, 800);
  } else if (type === 'HONEYTRAP') {
    logger.alert('SIMULATED_HONEYTRAP', { attempted_password: 'password' }, ip);
  } else if (type === 'TRAVEL') {
    logger.alert('SIMULATED_TRAVEL', { last_loc: 'Tokyo', current_loc: 'London' }, ip);
  }
  
  sendSuccess(res, { message: `Simulation [${type}] started.` });
};

const { dispatchWebhook } = require('../services/webhookService');

const triggerPanic = async (req, res, next) => {
  try {
    logAudit(req, 'GLOBAL_PANIC_TRIGGERED', 'SYSTEM_LOCKDOWN');
    logger.alert('GLOBAL_PANIC', { admin: req.user.username }, req.ip, req.user.id);
    
    // 8A — Trigger Critical System Webhook
    await dispatchWebhook('admin.panic', { 
      admin: req.user.username, 
      ip: req.ip, 
      timestamp: new Date() 
    });

    // 1. Get all active sessions to blacklist JTIs
    const sessionKeys = await sessionRedis.keys('session:*:*');
    const blacklistMulti = blacklistRedis.multi();
    
    for (const sKey of sessionKeys) {
      const sData = await redisGet(sessionRedis, sKey);
      if (sData && sData.jti) {
        blacklistMulti.set(`blacklist:${sData.jti}`, JSON.stringify({ reason: 'GLOBAL_PANIC' }), 'EX', 86400); // 24h
      }
    }
    await blacklistMulti.exec();

    // 2. Purge Sessions and Refresh Tokens
    const sessionMulti = sessionRedis.multi();
    sessionMulti.flushdb(); // DB 0
    sessionMulti.incr('panic_version');
    await sessionMulti.exec();

    // 3. Purge DB sessions
    await db.delete(activeSessions);

    // 4. Broadcast via Socket.io
    const io = logger.getIo();
    if (io) {
      io.emit('PANIC_MODE_ACTIVATED', { 
        message: 'A global security lockdown has been initiated by an administrator. All sessions terminated.',
        timestamp: new Date()
      });
    }

    sendSuccess(res, { message: 'Global Panic Mode activated. All sessions terminated and tokens blacklisted.' });
  } catch (err) {
    next(err);
  }
};

const getRolePermissions = async (req, res, next) => {
  try {
    const perms = await db.select().from(rolePermissions).orderBy(rolePermissions.role);
    sendSuccess(res, perms);
  } catch (err) {
    next(err);
  }
};

const updateRolePermission = async (req, res, next) => {
  const { role, resource, action, allowed, attributes } = req.body;
  try {
    logAudit(req, 'PERMISSION_UPDATE', `${role}:${resource}:${action}`, { allowed, attributes });
    
    // UPSERT logic for role_permissions
    // In Drizzle/PG: onConflictDoUpdate
    await db.insert(rolePermissions)
      .values({ role, resource, action, attributes: attributes ? JSON.stringify(attributes) : null })
      .onConflictDoUpdate({
        target: [rolePermissions.role, rolePermissions.resource, rolePermissions.action],
        set: { attributes: attributes ? JSON.stringify(attributes) : null }
      });
    
    // Invalidate Cache
    await sessionRedis.del(`perms:${role}:${resource}:${action}`);

    sendSuccess(res, { message: 'Permission updated successfully' });
  } catch (err) {
    next(err);
  }
};

const exportAuditLogs = async (req, res, next) => {
  try {
    const rows = await new Promise((resolve, reject) => {
      db.all(`SELECT * FROM audit_trail ORDER BY timestamp ASC`, [], (err, rows) => {
        if (err) reject(err); else resolve(rows);
      });
    });

    const decryptedLogs = rows.map(row => ({
      ...row,
      adminUsername: decrypt(row.admin_username),
      ipAddress: decrypt(row.ip_address)
    }));

    const dataString = JSON.stringify(decryptedLogs);
    const signature = crypto.createHmac('sha256', process.env.JWT_SECRET)
      .update(dataString)
      .digest('hex');

    const exportPayload = {
      metadata: {
        exportedAt: new Date().toISOString(),
        exportedBy: req.user.username,
        recordCount: decryptedLogs.length,
        integritySignature: signature,
        algorithm: 'HMAC-SHA256'
      },
      logs: decryptedLogs
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=nemesis_audit_export_${Date.now()}.json`);
    sendSuccess(res, exportPayload);
  } catch (err) {
    next(err);
  }
};

const getNavigationHistory = async (req, res, next) => {
  const { userId, sessionId } = req.query;
  try {
    const key = `telemetry:history:${userId}:${sessionId}`;
    const history = await sessionRedis.lrange(key, 0, -1);
    sendSuccess(res, history.map(h => JSON.parse(h)));
  } catch (err) {
    next(err);
  }
};

const forensicService = require('../services/forensicService');

const searchLogs = (req, res, next) => {
  const { q } = req.query; // LQL query string
  if (!q) return getLogs(req, res, next);

  try {
    // 5C — LQL (Log Query Language) Simple Parser
    // level:ALERT and ip:1.2.3.4 -> level = 'ALERT' AND ip_address = '1.2.3.4'
    let whereClause = q
      .replace(/level:(\w+)/g, "level = '$1'")
      .replace(/ip:([\d\.]+)/g, "ip_address = '$1'")
      .replace(/status:(\w+)/g, "status = '$1'")
      .replace(/and/gi, "AND")
      .replace(/or/gi, "OR");

    const query = `SELECT * FROM security_events WHERE ${whereClause} ORDER BY timestamp DESC LIMIT 100`;
    db.all(query, [], (err, rows) => {
      if (err) return sendError(res, 'LQL Syntax Error: ' + err.message, 400);
      sendSuccess(res, { securityEvents: rows, stats: {}, lqlEnabled: true });
    });
  } catch (err) {
    next(err);
  }
};

const getForensicSnapshot = async (req, res, next) => {
  const { type, id } = req.query; // e.g., type=IP, id=192.168.1.1
  try {
    const snapshot = await forensicService.generateForensicSnapshot(type, id, req.user.username);
    sendSuccess(res, snapshot);
  } catch (err) {
    next(err);
  }
};

module.exports = { 
  getLogs, 
  getAuditLogs, 
  getSessions, 
  terminateSession, 
  terminateAllSessions, 
  getFirewallRules, 
  addFirewallRule, 
  deleteFirewallRule, 
  getWebhooks, 
  addWebhook, 
  deleteWebhook, 
  simulateAttack,
  triggerPanic,
  getRolePermissions,
  updateRolePermission,
  exportAuditLogs,
  getForensicSnapshot,
  getNavigationHistory,
  searchLogs
};
