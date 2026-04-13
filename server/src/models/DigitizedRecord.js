const mongoose = require('mongoose');

const DigitizedRecordSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  nurseId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  documentUrl: { type: String },
  extractedText: { type: String },
  summary: { type: String },
  status: { type: String, enum: ['draft', 'sent', 'reviewed'], default: 'draft' },
}, { timestamps: true });

module.exports = mongoose.model('DigitizedRecord', DigitizedRecordSchema);
