// src/models/Medicine.js
const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, uppercase: true },
  category: { type: String, default: 'General' },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  threshold: { type: Number, default: 30, min: 0 },
  unit: { type: String, default: 'strip/10' },
  supplier: { type: String },
  batchNo: { type: String },
  mfgDate: { type: Date },
  expiryDate: { type: Date, required: true },
  description: { type: String },
  active: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.models.Medicine || mongoose.model('Medicine', medicineSchema);


