// server/config/constants.js
require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  DB_PATH: process.env.DB_PATH || 'database.sqlite',
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // Rate Limits
  GLOBAL_LIMIT: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  AUTH_LIMIT: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5,

  // Risk Constants
  RISK_THRESHOLDS: {
    BLOCK: 80,
    MFA: 40
  },
  
  COOKIE_OPTIONS: {
    httpOnly: true,
    // In production, when frontend is hosted on a different domain, cookies must be secure and SameSite=None
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.COOKIE_SAME_SITE || (process.env.NODE_ENV === 'production' ? 'None' : 'Lax'),
    path: '/'
  }
};
