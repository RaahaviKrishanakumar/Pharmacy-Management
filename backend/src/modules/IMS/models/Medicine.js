const mongoose = require('mongoose');

/**
 * Medicine Schema - Defines the structure of a medicine document in MongoDB.
 * Used for stock management, expiry tracking, and pricing.
 */
const medicineSchema = new mongoose.Schema(
  {
    // Business-facing medicine identifier used for duplicate prevention and display
    medicineId: {
      type: String,
      required: [true, 'Medicine ID is required'],
      trim: true,
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
    },
    dosageStrength: {
      type: String,
      required: [true, 'Dosage / strength is required'],
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    supplier: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    timestamps: false,
  }
);

module.exports = mongoose.models.Medicine || mongoose.model('Medicine', medicineSchema);

