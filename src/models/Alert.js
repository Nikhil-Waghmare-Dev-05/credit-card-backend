const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  reason: [String],
  isRead: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['active', 'investigating', 'resolved'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
