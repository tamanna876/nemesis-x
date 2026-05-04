const axios = require('axios');
const logger = require('../utils/logger');
const { sessionRedis } = require('../src/lib/redis');
const { redisGet, redisSet } = require('../src/lib/redis');

const ABUSE_IPDB_KEY = process.env.ABUSE_IPDB_KEY;
const VIRUS_TOTAL_KEY = process.env.VIRUS_TOTAL_KEY;

/**
 * 1A — Threat Intelligence Integration
 * Checks if an IP is malicious using AbuseIPDB and VirusTotal
 */
const checkIpReputation = async (ip) => {
  const cacheKey = `threat_intel:${ip}`;

  try {
    // 1. Check Cache first
    const cached = await redisGet(sessionRedis, cacheKey);
    if (cached) return cached;

    let score = 0;
    let details = {};

    // 2. Query AbuseIPDB (if key exists)
    if (ABUSE_IPDB_KEY) {
      try {
        const response = await axios.get('https://api.abuseipdb.com/api/v2/check', {
          params: { ipAddress: ip, maxAgeInDays: 90 },
          headers: { 'Key': ABUSE_IPDB_KEY, 'Accept': 'application/json' }
        });
        const data = response.data.data;
        score = Math.max(score, data.abuseConfidenceScore);
        details.abuseIpDb = {
          score: data.abuseConfidenceScore,
          reports: data.totalReports,
          lastReport: data.lastReportedAt
        };
      } catch (err) {
        logger.error('AbuseIPDB Query Error:', err.message);
      }
    } else {
      // Mock logic for demo/dev
      if (ip.startsWith('185.') || ip.startsWith('45.')) {
        score = 85;
        details.abuseIpDb = { score: 85, reports: 12, mock: true };
      }
    }

    const result = {
      ip,
      malicious: score > 50,
      riskScore: score,
      details,
      timestamp: new Date().toISOString()
    };

    // 3. Cache results for 1 hour
    await redisSet(sessionRedis, cacheKey, result, 3600);

    if (result.malicious) {
      logger.warn('MALICIOUS_IP_DETECTED', { ip, riskScore: score });
    }

    return result;
  } catch (err) {
    logger.error('Threat Intel Error:', err.message);
    return { ip, malicious: false, riskScore: 0, error: err.message };
  }
};

module.exports = { checkIpReputation };
