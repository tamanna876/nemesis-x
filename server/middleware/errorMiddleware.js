// server/middleware/errorMiddleware.js
const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Log critical errors to forensics
  logger.alert('SERVER_EXCEPTION', { 
    message, 
    stack: process.env.NODE_ENV === 'production' ? 'REDACTED' : err.stack,
    path: req.path
  }, req.ip);

  console.error(`[ERROR] ${req.method} ${req.path}:`, err);

  sendError(res, message, status);
};

module.exports = errorHandler;
