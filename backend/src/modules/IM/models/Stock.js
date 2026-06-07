// src/models/Stock.js
const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  medicine: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Medicine', 
    required: true 
  },
  batchNo: { 
    type: String, 
    required: true,
    trim: true
  },
  quantity: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  initialQuantity: {
    type: Number,
    required: true
  },
  expiryDate: { 
    type: Date, 
    required: true 
  },
  purchaseDate: { 
    type: Date, 
    default: Date.now 
  },
  unitCost: { 
    type: Number, 
    required: true,
    min: 0
  },
  supplier: { 
    type: String,
    trim: true
  },
  notes: { 
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'damaged', 'disposed', 'consumed'],
    default: 'active'
  },
  active: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

module.exports = mongoose.models.Stock || mongoose.model('Stock', stockSchema);


