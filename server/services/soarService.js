const db = require('../database');
const logger = require('../utils/logger');
const { dispatchWebhook } = require('./webhookService');

/**
 * Phase 2: SOAR (Security Orchestration, Automation, and Response)
 * Manages automated security playbooks and incident response.
 */

const executePlaybook = async (event, data) => {
  const { ip, userId, eventType, riskScore } = data;

  try {
    logger.info('SOAR_PLAYBOOK_TRIGGERED', { event, ip, eventType });

    switch (event) {
      case 'HIGH_RISK_LOGIN':
        // Action: Notify Admin + Force MFA if not enabled
        await dispatchWebhook('soar.incident', {
          severity: 'HIGH',
          message: `High risk login detected from ${ip}`,
          data: { ip, riskScore, eventType },
          actions: ['FORCE_MFA', 'TERMINATE_SESSION', 'BLOCK_IP']
        });
        break;

      case 'BRUTE_FORCE_DETECTED':
        // Action: Auto-block IP for 24h (Implemented in authService, but centralizing here)
        // We could also notify a Slack channel specifically for SOC Analysts
        break;

      case 'HONEYPOT_TRIGGERED':
        // Action: Block IP + Dispatch "Intruder Alert"
        break;

      default:
        logger.info('SOAR_NO_PLAYBOOK_FOR_EVENT', { event });
    }
  } catch (err) {
    logger.error('SOAR Execution Error:', err.message);
  }
};

const handleRemoteAction = async (action, target, adminId) => {
  logger.alert('SOAR_REMOTE_ACTION_RECEIVED', { action, target, adminId });

  try {
    switch (action) {
      case 'BLOCK_IP':
        db.run(`INSERT INTO firewall_rules (type, value, reason) VALUES (?, ?, ?)`,
          ['IP', target, `Remote Admin Action via Webhook`]);
        logger.warn('REMOTE_IP_BLOCK_EXECUTED', { ip: target, adminId });
        break;

      case 'UNBLOCK_IP':
        db.run(`DELETE FROM firewall_rules WHERE type = 'IP' AND value = ?`, [target]);
        logger.info('REMOTE_IP_UNBLOCK_EXECUTED', { ip: target, adminId });
        break;

      case 'TERMINATE_USER_SESSIONS':
        const authService = require('./authService');
        await authService.invalidateAllUserSessions(target);
        logger.warn('REMOTE_SESSIONS_PURGED', { userId: target, adminId });
        break;

      default:
        throw new Error(`Unknown SOAR action: ${action}`);
    }
    return { success: true, message: `Action ${action} executed on ${target}` };
  } catch (err) {
    logger.error('SOAR Remote Action Error:', err.message);
    throw err;
  }
};

module.exports = { executePlaybook, handleRemoteAction };
