// server/services/whatsappService.js
// WhatsApp alert service using Twilio API (mock for now)

const sendWhatsAppAlert = (phone, message) => {
  // In production, integrate with Twilio WhatsApp API
  console.log(`💬 [WHATSAPP ALERT] To: ${phone} | Message: ${message}`);
};

module.exports = { sendWhatsAppAlert };
