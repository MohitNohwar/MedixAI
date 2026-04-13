const mongoose = require('mongoose');

const SoapNotesSchema = new mongoose.Schema({
  subjective: { type: String, default: '' },
  objective: { type: String, default: '' },
  assessment: { type: String, default: '' },
  plan: { type: String, default: '' }
}, { _id: false });

const ScribeRecordSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  nurseId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  audioUrl: { type: String },
  transcript: { type: String },
  soapNotes: SoapNotesSchema,
  status: { type: String, enum: ['draft', 'sent', 'reviewed'], default: 'draft' },
}, { timestamps: true });

module.exports = mongoose.model('ScribeRecord', ScribeRecordSchema);
