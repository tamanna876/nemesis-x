const db = require('../database');
const { encrypt } = require('./encryption');
const crypto = require('crypto');

const logAudit = async (req, action, target, details = {}) => {
  const adminId = req.user ? req.user.id : null;
  const adminUsername = req.user ? req.user.username : 'SYSTEM';
  const ip = req.ip || req.connection.remoteAddress;

  // 5D — Encrypt sensitive fields
  const encryptedUsername = encrypt(adminUsername);
  const encryptedIp = encrypt(ip);

  try {
    // 6A — Get the hash of the last entry for chaining
    const lastLog = await new Promise((resolve) => {
      db.get(`SELECT hash FROM audit_trail ORDER BY id DESC LIMIT 1`, [], (err, row) => {
        resolve(row);
      });
    });

    const previousHash = lastLog ? lastLog.hash : '0'.repeat(64);
    
    // Create current hash: hash(adminId + action + target + details + previousHash)
    const currentData = `${adminId}${action}${target}${JSON.stringify(details)}${previousHash}`;
    const hash = crypto.createHash('sha256').update(currentData).digest('hex');

    db.run(`INSERT INTO audit_trail (admin_id, admin_username, action, target, details, ip_address, hash, previous_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [adminId, encryptedUsername, action, target, JSON.stringify(details), encryptedIp, hash, previousHash]);
  } catch (err) {
    console.error('Audit Logging Error:', err);
  }
};

module.exports = { logAudit };
