const rateLimit = require('express-rate-limit');
const db = require('../database');
const threatIntel = require('../services/threatIntelService');
const logger = require('../utils/logger');

// Rate Limiter: 5 attempts per 15 minutes for Auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // Slightly more generous for dev
  message: { error: 'CRITICAL: Brute-force protection activated. Access suspended for 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Global Rate Limiter: 100 requests per 15 minutes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Global system rate limit reached.' }
});

// Firewall Middleware: Instant block for blacklisted IPs
const firewallCheck = async (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  
  try {
    // 1. Check local Firewall Rules
    db.get(`SELECT * FROM firewall_rules WHERE type = 'IP' AND value = ?`, [ip], async (err, rule) => {
      if (err) return next();
      if (rule) {
        return res.status(403).json({ 
          error: 'FIREWALL BLOCK: Access denied by system administrator.',
          reason: rule.reason 
        });
      }

      // 2. Perform Threat Intelligence Check (cached in Redis)
      // We only run this for non-local IPs to save on API credits/overhead
      if (ip !== '::1' && ip !== '127.0.0.1' && !ip.startsWith('192.168.')) {
        const reputation = await threatIntel.checkIpReputation(ip);
        if (reputation.malicious && reputation.riskScore >= 90) {
          // Auto-block high-risk IPs
          db.run(`INSERT INTO firewall_rules (type, value, reason) VALUES (?, ?, ?)`,
            ['IP', ip, `Automated: Threat Intelligence High Risk (${reputation.riskScore})`]);
          
          return res.status(403).json({ 
            error: 'NEMESIS-X AUTO-BLOCK: Malicious IP signature detected.',
            threatScore: reputation.riskScore 
          });
        }
      }

      next();
    });
  } catch (err) {
    logger.error('Firewall Middleware Error:', err);
    next();
  }
};

module.exports = { authLimiter, apiLimiter, firewallCheck };
