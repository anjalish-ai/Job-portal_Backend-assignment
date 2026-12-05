const mongoose = require('mongoose');

module.exports = mongoose.model('Notification', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  readAt: Date,
}, { timestamps: true }));
