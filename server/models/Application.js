const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  jobId: { type: ObjectId, ref: 'Job', required: true },
  candidateId: { type: ObjectId, ref: 'User', required: true },
  coverNote: String,
  resume: { type: Buffer, required: true, select: false },
  status: { type: String, enum: ['applied', 'shortlisted', 'interview', 'rejected'], default: 'applied' },
}, { timestamps: true });

schema.index({ jobId: 1, candidateId: 1 }, { unique: true });
module.exports = mongoose.model('Application', schema);