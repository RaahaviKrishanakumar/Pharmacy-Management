const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { registerStaff, login, changePassword } = require('../controllers/authController');

const router = express.Router();

// Public routes
router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 })
], registerStaff);

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], login);

// Protected routes
router.get('/me', authMiddleware, async (req, res) => {
  res.json(req.user);
});

router.put('/profile', authMiddleware, [
  body('name').optional().notEmpty(),
  body('email').optional().isEmail()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (email) updates.email = email;

  try {
    if (email && email !== req.user.email) {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already in use' });
    }
    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ADD THIS ROUTE for staff password change
router.put('/change-password', authMiddleware, changePassword);

module.exports = router;