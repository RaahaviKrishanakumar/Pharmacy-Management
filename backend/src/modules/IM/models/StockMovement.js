const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
  type:     { type: String, enum: ['sale','restock','adjustment'], required: true },
  qty:      { type: Number, required: true },           // positive for additions, negative for deductions
  before:   { type: Number, required: true },
  after:    { type: Number, required: true },
  createdAt:{ type: Date, default: Date.now }
});

module.exports = mongoose.models.StockMovement || mongoose.model('StockMovement', stockMovementSchema);


