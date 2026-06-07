// src/routes/users.js
const { Router } = require('express');
const User = require('../models/User.js');
const { protect, adminOnly } = require('../middleware/auth.js');

const router = Router();

// GET all users (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  const { search } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  const users = await User.find(query).select('-password').sort({ createdAt: -1 });
  res.json(users);
});

// POST create user (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.create(req.body);
    const safe = user.toObject(); delete safe.password;
    res.status(201).json(safe);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH update user
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, rest, { new: true }).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE user
router.delete('/:id', protect, adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

module.exports = router;

