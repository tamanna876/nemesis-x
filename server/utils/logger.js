// server/utils/logger.js
const fs = require('fs');
const path = require('path');
const db = require('../database');

const logFilePath = path.join(__dirname, '../logs/security.log');

if (!fs.existsSync(path.join(__dirname, '../logs'))) {
  fs.mkdirSync(path.join(__dirname, '../logs'));
}

let ioInstance = null;

const setIo = (io) => {
  ioInstance = io;
};

const writeLog = (level, eventType, details, ip = null, userId = null) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    level,
    eventType,
    ip,
    userId,
    details
  };

  let detailsString = '{}';
  try {
    detailsString = JSON.stringify(details);
  } catch (e) {
    detailsString = JSON.stringify({ error: 'Circular reference or stringify error', originalType: typeof details });
  }

  db.run(`INSERT INTO security_events (level, event_type, details, ip_address, user_id) VALUES (?, ?, ?, ?, ?)`,
    [level, eventType, detailsString, ip, userId]);

  if (level === 'ALERT') {
    try {
      const webhookService = require('../services/webhookService');
      if (webhookService && typeof webhookService.dispatchWebhook === 'function') {
        webhookService.dispatchWebhook(eventType, { ...details, ip, userId });
      }
    } catch (e) {
      console.error('CRITICAL: Webhook service failure during alert:', e.message);
    }
  }

  let safeLogEntry = '';
  try {
    safeLogEntry = JSON.stringify(logEntry);
  } catch (e) {
    // Handle circular refs or large objects
    safeLogEntry = JSON.stringify({ ...logEntry, details: '[Circular or Complex Data]' });
  }

  fs.appendFile(logFilePath, safeLogEntry + '\n', (err) => {
    if (err) console.error('Failed to write to log file:', err);
  });

  if (ioInstance && level === 'ALERT') {
    ioInstance.emit('security_event', {
      type: eventType,
      level,
      ip,
      details,
      timestamp: logEntry.timestamp
    });
  }

  if (level === 'ALERT') {
    console.log(`\x1b[31m[SECURITY ALERT] ${eventType}: ${JSON.stringify(details)}\x1b[0m`);
  }
};

module.exports = {
  setIo,
  info: (eventType, details, ip, userId) => writeLog('INFO', eventType, details, ip, userId),
  warn: (eventType, details, ip, userId) => writeLog('WARN', eventType, details, ip, userId),
  error: (eventType, details, ip, userId) => writeLog('ERROR', eventType, details, ip, userId),
  alert: (eventType, details, ip, userId) => writeLog('ALERT', eventType, details, ip, userId)
};
