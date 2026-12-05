const mongoose = require('mongoose');

module.exports = mongoose.model('Job', new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['job', 'internship'], required: true },
  location: { type: String, required: true },
  skills: [String],
  salary: String,
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
}, { timestamps: true }));