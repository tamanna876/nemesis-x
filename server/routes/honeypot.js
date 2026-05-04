const express = require('express');
const router = express.Router();
const db = require('../database');
const logger = require('../utils/logger');
const { dispatchWebhook } = require('../services/webhookService');

/**
 * 4A — Honeypot Endpoints (Deception Technology)
 * These routes look sensitive but are traps for automated scanners and malicious actors.
 */

const trap = async (req, res) => {
  const ip = req.ip || req.connection.remoteAddress;
  const path = req.originalUrl;
  
  logger.alert('HONEYPOT_TRAP_ACTIVATED', { path, method: req.method }, ip);
  
  // 2A — Auto-Block Playbook: Instantly block the IP
  db.run(`INSERT INTO firewall_rules (type, value, reason, level) VALUES (?, ?, ?, ?)`,
    ['IP', ip, `Honeypot Trap Triggered: Accessed ${path}`, 'CRITICAL']);

  await dispatchWebhook('security.honeypot_trap', { 
    ip, 
    path, 
    userAgent: req.headers['user-agent'],
    action: 'IP_PERMANENTLY_BLOCKED'
  });

  // Return a generic error to keep them guessing
  return res.status(404).json({ error: 'Endpoint not found' });
};

// Common paths scanners look for
router.all('/.env', trap);
router.all('/wp-login.php', trap);
router.all('/admin/config-backup', trap);
router.all('/phpmyadmin', trap);
router.all('/backup.sql', trap);
router.all('/.git/config', trap);

module.exports = router;
