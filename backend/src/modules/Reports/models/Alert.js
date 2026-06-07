const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Low Stock', 'Expiry Warning', 'Reorder Recommendation', 'System Error'],
    required: true
  },
  message: { type: String, required: true },
  status: {
    type: String,
    enum: ['Unresolved', 'Resolved'],
    default: 'Unresolved'
  },
  medicineRef: { type: String }
}, { timestamps: true });

module.exports = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
