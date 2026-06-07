// src/routes/auth.js
const { Router } = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const { protect } = require('../middleware/auth.js');

const router = Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ error: 'Invalid credentials' });

    if (user.status !== 'active')
      return res.status(403).json({ error: 'Account inactive. Contact admin.' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    res.json({
      token: signToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        initials: user.initials,
        color: user.color,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  const u = req.user;
  res.json({
    id: u._id, name: u.name, email: u.email,
    role: u.role, initials: u.initials, color: u.color,
  });
});

// POST /api/auth/logout (stateless — client discards token)
router.post('/logout', protect, (_req, res) => res.json({ message: 'Logged out' }));

module.exports = router;

