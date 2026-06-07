const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Get all users (admin only)
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get pending staff (admin only)
// @route   GET /api/users/pending
exports.getPendingUsers = async (req, res) => {
  try {
    const pending = await User.find({
      role: 'staff',
      isApproved: false,
    }).select('-password');
    res.json(pending);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Approve staff (admin only)
// @route   PUT /api/users/approve/:id
exports.approveUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role !== 'staff') {
      return res.status(400).json({ message: 'Not a staff member' });
    }

    user.isApproved = true;
    await user.save();
    res.json({ message: 'User approved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new staff (admin only)
// @route   POST /api/users
exports.createUser = async (req, res) => {
  const { name, email, password, phone, address, role } = req.body;

  try {
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email already used' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashed,
      phone,
      address,
      role: role || 'staff',
      isApproved: role === 'staff' ? false : true, // if admin created as staff, pending; if role=admin, auto-approved (but you may not create admin via this route)
    });

    res.status(201).json({
      message: 'User created',
      user: { ...user._doc, password: undefined },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user (admin only, or staff updating own profile)
// @route   PUT /api/users/:id
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Staff can only update own profile (and only certain fields)
    if (req.user.role === 'staff' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, phone, address, email, password, role, isApproved } = req.body;

    // Admin can update everything, staff only name, phone, address (password via separate route)
    if (req.user.role === 'admin') {
      if (name) user.name = name;
      if (email) user.email = email;
      if (phone) user.phone = phone;
      if (address) user.address = address;
      if (role) user.role = role;
      if (isApproved !== undefined) user.isApproved = isApproved;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
      }
    } else {
      // staff: only update name, phone, address
      if (name) user.name = name;
      if (phone) user.phone = phone;
      if (address) user.address = address;
    }

    await user.save();
    res.json({
      message: 'User updated',
      user: { ...user._doc, password: undefined },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin' });
    }
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get own profile (for staff edit)
// @route   GET /api/users/profile
exports.getProfile = async (req, res) => {
  // req.user is set by protect middleware
  res.json(req.user);
};