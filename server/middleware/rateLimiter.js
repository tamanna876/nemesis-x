const { limitRedis } = require('../src/lib/redis');
const logger = require('../utils/logger');
const { logAudit } = require('../utils/auditLogger');

/**
 * Redis-backed Sliding Window Rate Limiter
 */
const rateLimiter = (options) => {
  const { 
    windowMs, 
    max, 
    endpoint = 'default',
    message = 'Too many requests, please try again later.' 
  } = options;

  return async (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const key = `ratelimit:${ip}:${endpoint}`;
    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      // Use Redis sorted set for sliding window
      const multi = limitRedis.multi();
      multi.zremrangebyscore(key, 0, windowStart);
      multi.zadd(key, now, now);
      multi.zcard(key);
      multi.pexpire(key, windowMs);
      
      const results = await multi.exec();
      const count = results[2][1];

      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, max - count));
      res.setHeader('X-RateLimit-Reset', Math.ceil((now + windowMs) / 1000));

      if (count > max) {
        logger.warn('RATE_LIMIT_EXCEEDED', { ip, endpoint, count }, ip);
        logAudit({ ip, user: { username: 'SYSTEM' } }, 'RATE_LIMIT_EXCEEDED', endpoint, { count, limit: max });
        
        res.setHeader('Retry-After', Math.ceil(windowMs / 1000));
        return res.status(429).json({
          success: false,
          error: 'Too Many Requests',
          message,
          retryAfter: Math.ceil(windowMs / 1000)
        });
      }

      next();
    } catch (err) {
      logger.error('Rate Limiter Error:', err);
      next(); // Fail open in case of Redis error, or next(err) to fail closed
    }
  };
};

const loginLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  endpoint: 'auth:login',
  message: 'Too many login attempts. Please try again after 15 minutes.'
});

const refreshLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  endpoint: 'auth:refresh'
});

const mfaLimiter = rateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  endpoint: 'auth:mfa'
});

const apiLimiter = rateLimiter({
  windowMs: 60 * 1000,
  max: 100,
  endpoint: 'api:general'
});

module.exports = {
  loginLimiter,
  refreshLimiter,
  mfaLimiter,
  apiLimiter
};
