const mongoose = require('mongoose');

module.exports = mongoose.model('Company', new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true, trim: true },
  description: String,
  website: String,
}, { timestamps: true }));