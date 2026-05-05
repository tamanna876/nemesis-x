// server/routes/user.js
const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const userController = require('../controllers/userController');

const router = express.Router();

router.use(authenticateToken);

// Alert settings endpoints
router.get('/alert-settings', userController.getAlertSettings);
router.post('/alert-settings', userController.updateAlertSettings);

module.exports = router;
