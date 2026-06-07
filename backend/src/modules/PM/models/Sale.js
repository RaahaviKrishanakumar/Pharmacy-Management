const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema({
  billNumber: { type: String },
  customerName: { type: String },
  medicines: [
    {
      medicineId: String,
      name: String,
      quantity: { type: Number, min: 1 },
      price: { type: Number, min: 0 }
    }
  ],
  total: { type: Number, min: 0 },
  soldBy: { type: String },
  date: { type: Date, default: Date.now },
  month: Number,
  year: Number
}, { timestamps: true });

module.exports = mongoose.models.Sale || mongoose.model('Sale', saleSchema);
