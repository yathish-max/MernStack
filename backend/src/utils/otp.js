const nodemailer = require('nodemailer');

function generateOtp() {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 10); // 10 minutes
  return { code, expiresAt };
}

async function sendOtpEmail(email, code) {
  if (!process.env.SMTP_HOST) {
    console.log('SMTP not configured. OTP for', email, 'is', code);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Your OTP code',
    text: `Your OTP code is ${code}. It expires in 10 minutes.`
  });
}

module.exports = { generateOtp, sendOtpEmail };
