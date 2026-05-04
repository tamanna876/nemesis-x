const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

const generateMfaSecret = (username) => {
  const secret = speakeasy.generateSecret({
    name: `${process.env.MFA_APP_NAME || 'NEMESIS-X'} (${username})`
  });
  return secret;
};

const verifyMfaToken = (secret, token) => {
  return speakeasy.totp.verify({
    secret: secret,
    encoding: 'base32',
    token: token,
    window: 1 // Allow 30s clock skew
  });
};

const generateQrCode = async (otpauthUrl) => {
  try {
    return await QRCode.toDataURL(otpauthUrl);
  } catch (err) {
    console.error('QR Generation Error:', err);
    throw err;
  }
};

module.exports = {
  generateMfaSecret,
  verifyMfaToken,
  generateQrCode
};
