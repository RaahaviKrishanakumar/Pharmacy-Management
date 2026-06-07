// src/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'] },
  contactNumber: { type: String, match: [/^\d{10}$/, 'Contact number must be exactly 10 digits'] },
  password:   { type: String, required: true, minlength: 6 },
  role:       { type: String, enum: ['admin', 'staff'], default: 'staff' },
  status:     { type: String, enum: ['active', 'inactive', 'pending'], default: 'active' },
  initials:   { type: String },
  color:      { type: String, default: '#0a2a5e' },
  lastLogin:  { type: Date },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.initials)
    this.initials = this.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  next();
});

userSchema.methods.matchPassword = function (pw) {
  return bcrypt.compare(pw, this.password);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
