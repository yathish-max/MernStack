const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const passport = require('passport');
const crypto = require('crypto');

const router = express.Router();
const User = require('../models/User');
const { sendOtpEmail, generateOtp } = require('../utils/otp');
const authMiddleware = require('../middleware/auth');

const upload = multer({ dest: 'uploads/' });

router.post('/signup', upload.single('profileImage'), async (req, res) => {
  try {
    const {
      fullName, email, password, phone, country, state, city, dob, interests, termsAccepted
    } = req.body;

    if (!termsAccepted || termsAccepted === 'false') return res.status(400).json({ message: 'Terms and Conditions must be accepted' });
    if (!email && !phone) return res.status(400).json({ message: 'Provide email or phone' });

    let existing = null;
    if (email) existing = await User.findOne({ email });
    if (!existing && phone) existing = await User.findOne({ phone });

    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashed = password ? await bcrypt.hash(password, 10) : undefined;
    const user = await User.create({
      fullName, email, password: hashed, phone, country, state, city,
      dob: dob || null,
      interests: interests ? JSON.parse(interests) : [],
      termsAccepted: termsAccepted === 'true' || termsAccepted === true,
      profileImage: req.file ? '/' + req.file.path : undefined,
      provider: 'local'
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.json({ message: 'Signup successful', token, user: { id: user._id, fullName: user.fullName, email: user.email }});
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}));

router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) return res.status(400).json({ message: 'Provide identifier and password' });
    const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
    if (!user || !user.password) return res.status(400).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.json({ message: 'Login successful', token, user: { id: user._id, fullName: user.fullName, email: user.email }});
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/login' }), (req, res) => {
  const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  return res.redirect(process.env.OAUTH_REDIRECT || `http://localhost:3000/oauth-success?token=${token}`);
});

router.get('/linkedin', passport.authenticate('linkedin'));
router.get('/linkedin/callback', passport.authenticate('linkedin', { session: false, failureRedirect: '/login' }), (req, res) => {
  const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  return res.redirect(process.env.OAUTH_REDIRECT || `http://localhost:3000/oauth-success?token=${token}`);
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Provide email' });
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'No user with that email' });
    const { code, expiresAt } = generateOtp();
    user.otp = { code, expiresAt };
    await user.save();
    await sendOtpEmail(email, code);
    res.json({ message: 'OTP sent to email' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { email, code } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.otp || user.otp.code !== code) return res.status(400).json({ message: 'Invalid OTP' });
    if (new Date() > user.otp.expiresAt) return res.status(400).json({ message: 'OTP expired' });
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.otp.resetToken = resetToken;
    await user.save();
    res.json({ message: 'OTP verified', resetToken });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.otp || user.otp.resetToken !== resetToken) return res.status(400).json({ message: 'Invalid token' });
    user.password = await require('bcryptjs').hash(newPassword, 10);
    user.otp = undefined;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/change-password', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const { currentPassword, newPassword } = req.body;
    if (!user) return res.status(404).json({ message: 'User not found' });
    const match = await require('bcryptjs').compare(currentPassword, user.password || '');
    if (!match) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = await require('bcryptjs').hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password changed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
