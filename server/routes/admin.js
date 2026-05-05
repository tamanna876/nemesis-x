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


// Anomaly Detection Model Training & Testing

const { trainAnomalyModel, predictAnomaly } = require('../services/anomalyDetectionService');
const { generateComplianceReport, getDPDPChecklist, exportAuditDocumentation } = require('../services/complianceService');
// Compliance: Generate report (POST /api/admin/compliance/report)
router.post('/compliance/report', async (req, res) => {
	// Expects { auditLogs: [...] }
	const { auditLogs } = req.body;
	const dpdpChecklist = getDPDPChecklist();
	const report = generateComplianceReport(auditLogs, dpdpChecklist);
	res.json(report);
});

// Compliance: Get DPDP checklist (GET /api/admin/compliance/dpdp)
router.get('/compliance/dpdp', (req, res) => {
	res.json(getDPDPChecklist());
});

// Compliance: Export audit logs (POST /api/admin/compliance/export)
router.post('/compliance/export', (req, res) => {
	// Expects { auditLogs: [...] }
	const { auditLogs } = req.body;
	const filePath = exportAuditDocumentation(auditLogs);
	res.json({ filePath });
});

// Train anomaly model (POST /api/admin/anomaly/train)
router.post('/anomaly/train', async (req, res) => {
	// Expects { data: [[...], [...], ...] }
	const { data } = req.body;
	const result = await trainAnomalyModel(data);
	res.json(result);
});

// Predict anomaly (POST /api/admin/anomaly/predict)
router.post('/anomaly/predict', async (req, res) => {
	// Expects { sample: [...] }
	const { sample } = req.body;
	const result = await predictAnomaly(sample);
	res.json(result);
});

module.exports = router;
