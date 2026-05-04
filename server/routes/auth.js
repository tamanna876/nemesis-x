// server/routes/auth.js
const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { loginSchema, mfaVerifySchema } = require('../utils/schemas');
const { loginLimiter, refreshLimiter, mfaLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', loginLimiter, validate(loginSchema), authController.login);

router.post('/logout', authController.logout);
router.post('/refresh', refreshLimiter, authController.refreshToken);

router.post('/mfa/enroll', authenticateToken, authController.mfaEnroll);
router.post('/mfa/verify', authenticateToken, mfaLimiter, validate(mfaVerifySchema), authController.mfaVerify);

router.get('/status', authenticateToken, (req, res) => {
  res.json({ authenticated: true, user: req.user });
});

module.exports = router;
