// src/models/Sale.js
const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
  name:     { type: String, required: true },
  qty:      { type: Number, required: true, min: 1 },
  price:    { type: Number, required: true, min: 0 },
}, { _id: false });

const saleSchema = new mongoose.Schema({
  billNo:     { type: String, required: true, unique: true },
  patient:    { type: String, default: 'Walk-in Customer' },
  items:      [saleItemSchema],
  subtotal:   { type: Number, required: true, min: 0 },
  tax:        { type: Number, required: true, min: 0 },
  total:      { type: Number, required: true, min: 0 },
  payMethod:  { type: String, enum: ['Cash', 'Card', 'Insurance'], default: 'Cash' },
  status:     { type: String, enum: ['completed', 'refunded', 'pending'], default: 'completed' },
  servedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.models.Sale || mongoose.model('Sale', saleSchema);


