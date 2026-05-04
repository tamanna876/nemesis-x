const logger = require('../utils/logger');
const db = require('../database');

/**
 * Phase 5: AI-Powered Behavioral Analytics & Predictive Engine
 * Handles typing biometrics and threat forecasting.
 */

const analyzeTypingPattern = (username, currentPattern, storedPattern) => {
  if (!storedPattern) return { score: 100, confidence: 'LOW', message: 'No baseline pattern found.' };

  // Simplified typing biometrics analysis (dwell time / flight time comparison)
  // In a real app, this would use a neural network or statistical model
  let matchScore = 0;
  const currentKeys = Object.keys(currentPattern);
  
  currentKeys.forEach(key => {
    if (storedPattern[key]) {
      const diff = Math.abs(currentPattern[key] - storedPattern[key]);
      if (diff < 50) matchScore += 10; // Within 50ms
    }
  });

  const finalScore = (matchScore / (currentKeys.length * 10)) * 100;
  
  logger.info('AI_BIOMETRIC_ANALYSIS', { username, matchScore: finalScore });
  return { 
    score: finalScore, 
    confidence: currentKeys.length > 5 ? 'HIGH' : 'LOW',
    authorized: finalScore > 60
  };
};

const predictNextAttack = async () => {
  // 5B — Predictive Alerting: Analyzing frequency of failed logins in the last hour
  try {
    const recentFails = await new Promise((resolve) => {
      db.all(`SELECT COUNT(*) as count FROM login_logs WHERE status = 'FAIL' AND timestamp > datetime('now', '-1 hour')`, [], (err, rows) => {
        resolve(rows[0]?.count || 0);
      });
    });

    let forecast = 'LOW';
    let probability = recentFails * 5;

    if (probability > 70) forecast = 'CRITICAL';
    else if (probability > 40) forecast = 'HIGH';
    else if (probability > 20) forecast = 'MODERATE';

    return {
      forecast,
      probability: Math.min(probability, 99),
      reason: `Based on ${recentFails} failed attempts in the last 60 minutes.`,
      nextExpectedWindow: '15-45 minutes'
    };
  } catch (err) {
    return { forecast: 'UNKNOWN', probability: 0 };
  }
};

module.exports = { analyzeTypingPattern, predictNextAttack };
