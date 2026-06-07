const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String },
    supplier: { type: String },
    price: { type: Number, required: true, min: [0, 'Price must be positive'] },
    stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
    expiryDate: { type: Date }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Medicine || mongoose.model('Medicine', medicineSchema);
