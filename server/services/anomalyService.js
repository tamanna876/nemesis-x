const { Matrix } = require('ml-matrix');
const { sessionRedis, redisGet, redisSet } = require('../src/lib/redis');
const db = require('../database');
const logger = require('../utils/logger');

const PATTERN_CACHE_TTL = 86400; // 24 hours

const getFeatures = (row) => {
  const date = new Date(row.timestamp);
  return [
    date.getHours() / 24,           // Hour normalized
    date.getDay() / 7,              // Day normalized
    (row.lat + 90) / 180,           // Latitude normalized
    (row.lon + 180) / 360           // Longitude normalized
  ];
};

const analyzeUserPattern = async (userId) => {
  const cacheKey = `behavior:${userId}`;
  
  try {
    const cached = await redisGet(sessionRedis, cacheKey);
    if (cached) return cached;

    return new Promise((resolve) => {
      db.all(`SELECT timestamp, lat, lon FROM login_logs WHERE user_id = ? AND status = 'SUCCESS' ORDER BY timestamp DESC LIMIT 50`, [userId], async (err, rows) => {
        if (err || rows.length < 10) return resolve({ training: true });

        const data = rows.map(getFeatures);
        const matrix = new Matrix(data);
        
        const centroid = matrix.mean('column').to1DArray();
        
        const stdDevs = [];
        for (let i = 0; i < matrix.columns; i++) {
          const col = matrix.getColumn(i);
          const mean = centroid[i];
          const variance = col.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / col.length;
          stdDevs.push(Math.sqrt(variance));
        }

        const pattern = { centroid, stdDevs, training: false };
        await redisSet(sessionRedis, cacheKey, pattern, PATTERN_CACHE_TTL);
        resolve(pattern);
      });
    });
  } catch (err) {
    logger.error('Behavior Analysis Error:', err);
    return { training: true };
  }
};

const calculateConfidence = (pattern, currentData) => {
  if (pattern.training) return { confidence: 1.0, flags: ['LEARNING_MODE'] };

  const currentFeatures = [
    new Date().getHours() / 24,
    new Date().getDay() / 7,
    (currentData.lat + 90) / 180,
    (currentData.lon + 180) / 360
  ];

  // Calculate Mahalanobis-like distance (Euclidean distance normalized by StdDev)
  let totalDistance = 0;
  const deviations = [];

  for (let i = 0; i < currentFeatures.length; i++) {
    const diff = Math.abs(currentFeatures[i] - pattern.centroid[i]);
    const normalizedDiff = pattern.stdDevs[i] > 0 ? diff / pattern.stdDevs[i] : diff * 10;
    
    if (normalizedDiff > 3) { // 3 Sigmas = Anomaly
      deviations.push(i);
    }
    totalDistance += Math.pow(normalizedDiff, 2);
  }

  const score = Math.sqrt(totalDistance);
  const confidence = Math.max(0.1, 1 - (score / 10)); // Heuristic normalization

  const flags = [];
  if (deviations.includes(0)) flags.push('TEMPORAL_DEVIATION');
  if (deviations.includes(2) || deviations.includes(3)) flags.push('GEOGRAPHIC_DEVIATION');

  return {
    confidence,
    isAnomaly: score > 5, // Threshold for anomaly
    score,
    flags
  };
};

module.exports = { analyzeUserPattern, calculateConfidence };
