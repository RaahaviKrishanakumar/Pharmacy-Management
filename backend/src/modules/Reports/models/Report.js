const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a report title']
  },
  description: {
    type: String,
    required: [true, 'Please add a report description']
  },
  moduleSource: {
    type: String,
    enum: ['IMS', 'SM', 'UM', 'IM', 'PM', 'General'],
    default: 'General'
  },
  status: {
    type: String,
    enum: ['Pending', 'Reviewed', 'Resolved'],
    default: 'Pending'
  }
}, { timestamps: true });

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
