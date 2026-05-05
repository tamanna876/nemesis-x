// server/services/alertService.js
// Unified alert service for Email, SMS, and WhatsApp

const { sendSecurityAlert } = require('../utils/emailService');
const { sendSMSAlert } = require('./smsService');
const { sendWhatsAppAlert } = require('./whatsappService');

/**
 * Send security alert to all channels
 * @param {Object} options - { type, details, phone, whatsapp }
 */
function sendAllAlerts({ type, details, phone, whatsapp }) {
  // Email
  sendSecurityAlert(type, details);
  // SMS
  if (phone) sendSMSAlert(phone, `[${type}] ${details.reason || 'Suspicious activity detected.'}`);
  // WhatsApp
  if (whatsapp) sendWhatsAppAlert(whatsapp, `[${type}] ${details.reason || 'Suspicious activity detected.'}`);
}

module.exports = { sendAllAlerts };