// src/models/Supplier.js
const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  contact:   { type: String, match: [/^\d{10}$/, 'Contact must be 10 digits'] },
  email:     { type: String, match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'] },
  phone:     { type: String, match: [/^\d{10}$/, 'Phone must be 10 digits'] },
  address:   { type: String },
  category:  { type: String },
  status:    { type: String, enum: ['active', 'inactive'], default: 'active' },
  rating:    { type: Number, min: 1, max: 5, default: 4 },
  leadDays:  { type: Number, default: 3 },
  notes:     { type: String },
}, { timestamps: true });

module.exports = mongoose.models.Supplier || mongoose.model('Supplier', supplierSchema);


