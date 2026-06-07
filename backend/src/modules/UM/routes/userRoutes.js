import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// --- NLP Fuzzy Matcher Helper ---
const getLevenshteinDistance = (a, b) => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const matrix = Array(b.length + 1).fill().map(() => Array(a.length + 1).fill(0));
  for (let i = 0; i <= b.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) matrix[i][j] = matrix[i - 1][j - 1];
      else matrix[i][j] = Math.min(matrix[i-1][j-1], matrix[i][j-1], matrix[i-1][j]) + 1;
    }
  }
  return matrix[b.length][a.length];
};

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// LOGIN (Authentication)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });
    
    if (user.status === 'Inactive') return res.status(403).json({ error: "Account is Suspended." });
    if (user.status === 'Pending') return res.status(403).json({ error: "Account is awaiting administrative approval." });

    user.last_login = new Date();
    await user.save();

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '8h' });
    
    res.status(200).json({ token, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: "Server login error" });
  }
});

// CREATE USER (C) - Validations + NLP String Matching
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // 1. Validation & Security Check
    const pwdRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
    if (!pwdRegex.test(password)) {
      return res.status(400).json({ error: "Password must be 8+ chars & include letters, numbers, and symbols." });
    }

    // 2. NLP Duplicate Checking
    const existingUsers = await User.find({});
    const similarityWarning = existingUsers.some(u => {
      const emailDist = getLevenshteinDistance(u.email, email);
      const nameDist = getLevenshteinDistance(u.name.toLowerCase(), name.toLowerCase());
      return emailDist < 3 || nameDist < 3; // Strict deduplication
    });

    if (similarityWarning && !req.body.forceOverride) {
      return res.status(409).json({ warning: "NLP Detects highly similar existing user account.", suggestOverride: true });
    }

    // 3. Document Creation
    const newUser = new User({
      user_id: `USR-${Math.floor(Math.random() * 1000000)}`,
      name, email, password_hash: password, role,
      audit_logs: [{ action: 'Created account', performed_by: 'SystemAdmin' }]
    });

    await newUser.save();
    res.status(201).json({ message: "User successfully cataloged", data: newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ USERS (R) - Optional search/filter
router.get('/', async (req, res) => {
  try {
    let filterQuery = {};
    if (req.query.search) {
      filterQuery.$or = [
        { name: new RegExp(req.query.search, 'i') },
        { email: new RegExp(req.query.search, 'i') }
      ];
    }
    if (req.query.status) filterQuery.status = req.query.status;

    const users = await User.find(filterQuery).select('-password_hash').sort({ created_at: -1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: "Query Failed" });
  }
});

// UPDATE USER (U) 
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if(!user) return res.status(404).json({ error: "Not found" });
    
    Object.assign(user, req.body);
    user.audit_logs.push({ action: `Updated profile details`, performed_by: 'AuthorizedUser' });
    
    await user.save();
    res.status(200).json({ message: "Updated successfully", user });
  } catch (error) { res.status(500).json({ error }); }
});

// DELETE USER (D) - Soft Delete Archive
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if(!user) return res.status(404).json({ error: "Not found" });
    
    user.status = 'Inactive'; // Soft Delete
    user.audit_logs.push({ action: 'Soft Deleted (Suspended)', performed_by: 'AuthorizedUser' });
    await user.save();
    
    res.status(200).json({ message: "User archived successfully." });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
