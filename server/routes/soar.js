const express = require('express');
const router = express.Router();
const soarService = require('../services/soarService');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/permissionMiddleware');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Phase 2: SOAR Action Endpoint
 * This acts as the receiver for remote actions (simulating Slack/Discord callbacks)
 * or manual triggers from the SOC dashboard.
 */
router.post('/action', authenticateToken, authorize('system', 'MANAGE'), async (req, res) => {
  const { action, target } = req.body;
  const adminId = req.user.id;

  try {
    const result = await soarService.handleRemoteAction(action, target, adminId);
    sendSuccess(res, result);
  } catch (err) {
    sendError(res, err.message, 500);
  }
});

// For public callback simulation (In real world, this would have signature verification)
router.post('/callback/:secret', async (req, res) => {
  const { secret } = req.params;
  const { action, target, admin_handle } = req.body;

  // Verify secret (from webhooks table)
  // ... logic ...

  try {
    const result = await soarService.handleRemoteAction(action, target, `REMOTE:${admin_handle}`);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
