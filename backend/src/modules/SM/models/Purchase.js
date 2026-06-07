const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    costPrice: {
      type: Number,
      required: true,
      min: [0, 'Cost price must be a positive number']
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, 'Subtotal must be a positive number']
    }
  },
  { _id: false }
);

const purchaseSchema = new mongoose.Schema(
  {
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: true
    },
    purchaseDate: {
      type: Date,
      required: true
    },
    totalCost: {
      type: Number,
      required: true,
      min: [0, 'Total cost must be a positive number']
    },
    deliveryStatus: {
      type: String,
      enum: ['Pending', 'Delivered'],
      default: 'Pending'
    },
    items: {
      type: [purchaseItemSchema],
      validate: [
        {
          validator: function (value) {
            return Array.isArray(value) && value.length > 0;
          },
          message: 'At least one purchase item is required'
        }
      ]
    }
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

module.exports = mongoose.models.Purchase || mongoose.model('Purchase', purchaseSchema);


