// server/controllers/userController.js
const db = require('../database');
const { sendSuccess, sendError } = require('../utils/response');

// For demo: store alert settings in user table (add columns if needed)
const getAlertSettings = (req, res) => {
  const userId = req.user.id;
  db.get('SELECT phone, whatsapp, email FROM users WHERE id = ?', [userId], (err, row) => {
    if (err) return sendError(res, 'DB error', 500);
    sendSuccess(res, row || {});
  });
};

const updateAlertSettings = (req, res) => {
  const userId = req.user.id;
  const { phone, whatsapp, email } = req.body;
  db.run('UPDATE users SET phone = ?, whatsapp = ?, email = ? WHERE id = ?', [phone, whatsapp, email, userId], function(err) {
    if (err) return sendError(res, 'DB error', 500);
    sendSuccess(res, { message: 'Alert settings updated' });
  });
};

module.exports = { getAlertSettings, updateAlertSettings };
