const { checkPermission } = require('../services/permissionService');
const { logAudit } = require('../utils/auditLogger');
const logger = require('../utils/logger');

const authorize = (resource, action) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication Required' });
    }

    const context = {
      ip: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent']
    };

    const { allowed, reason } = await checkPermission(req.user, resource, action, context);

    if (!allowed) {
      // 4D — Audit every permission check — log denials
      logger.warn('PERMISSION_DENIED', { 
        userId: req.user.id, 
        role: req.user.role, 
        resource, 
        action, 
        reason 
      }, context.ip, req.user.id);
      
      logAudit(req, 'PERMISSION_DENIED', resource, { action, reason });

      return res.status(403).json({ 
        success: false, 
        error: 'Forbidden', 
        message: reason || 'You do not have permission to perform this action.' 
      });
    }

    next();
  };
};

module.exports = { authorize };
