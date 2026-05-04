const { db } = require('../db');
const { rolePermissions } = require('../db/schema');
const { eq, and } = require('drizzle-orm');
const { sessionRedis, redisGet, redisSet } = require('../src/lib/redis');
const logger = require('../utils/logger');

const PERM_CACHE_TTL = 3600; // 1 hour

/**
 * Evaluates if a user has permission to perform an action on a resource.
 * Supports RBAC (Role) and ABAC (Attributes).
 */
const checkPermission = async (user, resource, action, context = {}) => {
  const role = user.role;
  const cacheKey = `perms:${role}:${resource}:${action}`;

  try {
    // 1. Check Cache
    let permission = await redisGet(sessionRedis, cacheKey);

    if (!permission) {
      // 2. Check DB
      const result = await db.select()
        .from(rolePermissions)
        .where(and(
          eq(rolePermissions.role, role),
          eq(rolePermissions.resource, resource),
          eq(rolePermissions.action, action)
        ))
        .limit(1);
      
      permission = result[0] || { allowed: false };
      await redisSet(sessionRedis, cacheKey, permission, PERM_CACHE_TTL);
    }

    if (!permission || (permission.allowed === false && !permission.id)) {
      return { allowed: false, reason: 'No matching permission found for this role.' };
    }

    // 3. ABAC Evaluation
    if (permission.attributes) {
      const attrs = JSON.parse(permission.attributes);
      
      // Example ABAC: Time-based access
      if (attrs.timeRange) {
        const hour = new Date().getHours();
        if (hour < attrs.timeRange.start || hour > attrs.timeRange.end) {
          return { allowed: false, reason: 'Action outside of permitted time range.' };
        }
      }

      // Example ABAC: IP-based access
      if (attrs.allowedIps && !attrs.allowedIps.includes(context.ip)) {
        return { allowed: false, reason: 'Action restricted from this IP address.' };
      }
    }

    return { allowed: true };
  } catch (err) {
    logger.error('Permission Check Error:', err);
    return { allowed: false, reason: 'Internal error during permission check.' };
  }
};

const seedDefaultPermissions = async () => {
  const defaults = [
    // Super Admin: MANAGE everything
    { role: 'super_admin', resource: '*', action: 'MANAGE' },
    
    // Admin: MANAGE most things
    { role: 'admin', resource: 'sessions', action: 'MANAGE' },
    { role: 'admin', resource: 'firewall', action: 'MANAGE' },
    { role: 'admin', resource: 'logs', action: 'READ' },
    
    // Analyst: READ logs, MANAGE firewall
    { role: 'analyst', resource: 'logs', action: 'READ' },
    { role: 'analyst', resource: 'firewall', action: 'MANAGE' },
    
    // Read-Only
    { role: 'read_only', resource: 'logs', action: 'READ' },
    { role: 'read_only', resource: 'dashboard', action: 'READ' },
  ];

  for (const p of defaults) {
    await db.insert(rolePermissions).values(p).onConflictDoNothing();
  }
};

module.exports = { checkPermission, seedDefaultPermissions };
