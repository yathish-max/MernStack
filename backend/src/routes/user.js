const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password -otp');
  res.json({ user });
});

router.get('/protected-data', auth, (req, res) => {
  res.json({ secret: 'this is protected data for user ' + req.userId });
});

module.exports = router;
