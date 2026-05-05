// server/services/smsService.js
// SMS alert service using Fast2SMS (mock for now)

const sendSMSAlert = (phone, message) => {
  // In production, integrate with Fast2SMS API
  console.log(`📲 [SMS ALERT] To: ${phone} | Message: ${message}`);
};

module.exports = { sendSMSAlert };
