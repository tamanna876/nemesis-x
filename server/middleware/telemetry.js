const { sessionRedis } = require('../src/lib/redis');

/**
 * 4B — Session Replay / Navigation Telemetry
 * Tracks user navigation paths to build a forensic timeline.
 */
const trackNavigation = async (req, res, next) => {
  // Only track authenticated requests with a session
  if (req.user && req.user.sessionId) {
    const key = `telemetry:history:${req.user.id}:${req.user.sessionId}`;
    const entry = {
      path: req.originalUrl,
      method: req.method,
      timestamp: new Date().toISOString(),
      ip: req.ip
    };

    try {
      // Store the last 50 navigation steps in a list
      await sessionRedis.lpush(key, JSON.stringify(entry));
      await sessionRedis.ltrim(key, 0, 49);
      await sessionRedis.expire(key, 3600); // 1 hour TTL
    } catch (err) {
      // Fail silently for telemetry
    }
  }
  next();
};

module.exports = { trackNavigation };
