// server/routes/admin.js
const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/permissionMiddleware');
const validate = require('../middleware/validate');
const { terminateSessionSchema, firewallRuleSchema } = require('../utils/schemas');

const router = express.Router();

router.use(authenticateToken);

// Read-Only (Logs, Audit, Sessions)
router.get('/logs', authorize('logs', 'READ'), adminController.getLogs);
router.get('/search/logs', authorize('logs', 'READ'), adminController.searchLogs);
router.get('/audit', authorize('audit', 'READ'), adminController.getAuditLogs);
router.get('/forensic/replay', authorize('audit', 'READ'), adminController.getNavigationHistory);
router.get('/audit/export', authorize('audit', 'MANAGE'), adminController.exportAuditLogs);
router.get('/forensic/snapshot', authorize('audit', 'READ'), adminController.getForensicSnapshot);
router.get('/sessions', authorize('sessions', 'READ'), adminController.getSessions);
router.get('/firewall', authorize('firewall', 'READ'), adminController.getFirewallRules);

// Destructive (Sessions, Firewall)
router.delete('/sessions/all', authorize('sessions', 'MANAGE'), adminController.terminateAllSessions);
router.delete('/sessions/:id', authorize('sessions', 'MANAGE'), validate(terminateSessionSchema), adminController.terminateSession);
router.post('/firewall', authorize('firewall', 'MANAGE'), validate(firewallRuleSchema), adminController.addFirewallRule);
router.delete('/firewall/:id', authorize('firewall', 'MANAGE'), adminController.deleteFirewallRule);

router.get('/webhooks', authorize('webhooks', 'READ'), adminController.getWebhooks);
router.post('/webhooks', authorize('webhooks', 'MANAGE'), adminController.addWebhook);
router.delete('/webhooks/:id', authorize('webhooks', 'MANAGE'), adminController.deleteWebhook);

router.get('/permissions', authorize('permissions', 'READ'), adminController.getRolePermissions);
router.post('/permissions', authorize('permissions', 'MANAGE'), adminController.updateRolePermission);

router.post('/panic', authorize('system', 'PANIC'), adminController.triggerPanic);
router.post('/simulate-attack', authorize('system', 'MANAGE'), adminController.simulateAttack);

module.exports = router;
