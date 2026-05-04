const db = require('../database');
const crypto = require('crypto');
const logger = require('../utils/logger');
const { sessionRedis, redisGet } = require('../src/lib/redis');

/**
 * Phase 4: Digital Forensic Analysis & Evidence Package
 * Generates a tamper-proof evidence package for a specific entity.
 */

const generateForensicSnapshot = async (entityType, entityId, adminId) => {
  logger.info('FORENSIC_SNAPSHOT_INITIATED', { entityType, entityId, adminId });

  try {
    let evidence = {
      metadata: {
        caseId: `NEX-FOR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        timestamp: new Date().toISOString(),
        generatedBy: adminId,
        entity: { type: entityType, id: entityId }
      },
      telemetry: {},
      logs: []
    };

    if (entityType === 'IP') {
      // Collect all logs for this IP
      evidence.logs = await new Promise((resolve, reject) => {
        db.all(`SELECT * FROM security_events WHERE ip_address = ? ORDER BY timestamp DESC`, [entityId], (err, rows) => {
          if (err) reject(err); else resolve(rows);
        });
      });

      // Get current reputation
      const threatIntel = require('./threatIntelService');
      evidence.telemetry.threatIntel = await threatIntel.checkIpReputation(entityId);
    } else if (entityType === 'USER') {
      // Collect user activity
      evidence.logs = await new Promise((resolve, reject) => {
        db.all(`SELECT * FROM login_logs WHERE user_id = ? ORDER BY timestamp DESC`, [entityId], (err, rows) => {
          if (err) reject(err); else resolve(rows);
        });
      });
      
      // Get session history from Redis
      const sessionKeys = await sessionRedis.keys(`session:${entityId}:*`);
      evidence.telemetry.activeSessions = [];
      for (const key of sessionKeys) {
        const data = await redisGet(sessionRedis, key);
        if (data) evidence.telemetry.activeSessions.push(data);
      }
    }

    // 4A — Digital Signature for Immutability
    const packageString = JSON.stringify(evidence);
    const signature = crypto.createHmac('sha256', process.env.JWT_SECRET || 'forensic_secret')
      .update(packageString)
      .digest('hex');

    evidence.integrity = {
      signature,
      algorithm: 'HMAC-SHA256',
      status: 'VERIFIED_ON_GENERATION'
    };

    logger.alert('FORENSIC_SNAPSHOT_COMPLETED', { caseId: evidence.metadata.caseId, entityId });
    return evidence;
  } catch (err) {
    logger.error('Forensic Snapshot Error:', err.message);
    throw err;
  }
};

module.exports = { generateForensicSnapshot };
