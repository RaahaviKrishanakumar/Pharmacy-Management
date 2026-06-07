const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a review title']
  },
  content: {
    type: String,
    required: [true, 'Please add review content']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: [true, 'Please add a rating between 1 and 5']
  },
  moduleSource: {
    type: String,
    enum: ['IMS', 'SM', 'UM', 'IM', 'PM', 'General'],
    default: 'General'
  }
}, { timestamps: true });

module.exports = mongoose.models.Review || mongoose.model('Review', reviewSchema);
