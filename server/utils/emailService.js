// server/utils/emailService.js

/**
 * Mock Email Service for NEMESIS-X
 * In a production environment, this would use nodemailer or a service like SendGrid.
 */
const sendSecurityAlert = (type, details) => {
  const timestamp = new Date().toLocaleString();
  console.log('-------------------------------------------');
  console.log(`🔥 [SECURITY ALERT] ${type.toUpperCase()}`);
  console.log(`⏰ Time: ${timestamp}`);
  console.log(`👤 User: ${details.username || 'Unknown'}`);
  console.log(`🌐 IP: ${details.ip || 'Unknown'}`);
  console.log(`📍 Location: ${details.city || 'Unknown'}, ${details.country || 'Unknown'}`);
  
  if (details.reason) {
    console.log(`🚩 Reason: ${details.reason}`);
  }
  
  console.log('📧 Message: A suspicious login attempt was detected. Please verify.');
  console.log('-------------------------------------------');
};

module.exports = { sendSecurityAlert };
