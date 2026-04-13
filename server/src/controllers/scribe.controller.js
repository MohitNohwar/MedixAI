const ScribeRecord = require('../models/ScribeRecord');
const Patient = require('../models/Patient');
const NurseProfile = require('../models/NurseProfile');
const { transcribeAudio } = require('../services/aiTranscription.service');
const { generateSoapNotes } = require('../services/soapGeneration.service');

/**
 * Helper: Verify nurse can access patient
 * Nurse must be assigned to the same doctor as the patient
 */
const canNurseAccessPatient = async (nurseId, patientId) => {
  const patient = await Patient.findById(patientId);
  if (!patient) return false;

  const nurseProfile = await NurseProfile.findOne({ userId: nurseId });
  if (!nurseProfile) return false;

  // Nurse's assigned doctor must match patient's assigned doctor
  return nurseProfile.assignedDoctorId.toString() === patient.assignedDoctorId.toString();
};

/**
 * Create a new scribe record (draft)
 */
exports.createScribeRecord = async (req, res) => {
  try {
    const { patientId } = req.body;
    const nurseId = req.user.id;

    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Verify nurse has access to this patient
    const canAccess = await canNurseAccessPatient(nurseId, patientId);
    if (!canAccess) {
      return res.status(403).json({ message: 'You do not have access to this patient' });
    }

    // Create draft scribe record
    const scribeRecord = new ScribeRecord({
      patientId,
      nurseId,
      doctorId: patient.assignedDoctorId,
      status: 'draft'
    });

    await scribeRecord.save();
    res.status(201).json({ success: true, data: scribeRecord });
  } catch (error) {
    res.status(500).json({ message: 'Error creating scribe record', error: error.message });
  }
};

/**
 * Upload audio and generate transcript + SOAP notes
 */
exports.uploadAudioAndProcess = async (req, res) => {
  try {
    const { scribeRecordId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!req.file) {
      return res.status(400).json({ message: 'No audio file uploaded' });
    }

    // Get scribe record
    const scribeRecord = await ScribeRecord.findById(scribeRecordId);
    if (!scribeRecord) {
      return res.status(404).json({ message: 'Scribe record not found' });
    }

    // Access control
    if (userRole === 'nurse' && scribeRecord.nurseId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Store audio file path
    scribeRecord.audioUrl = `/uploads/audio/${req.file.filename}`;

    // Transcribe audio
    const transcript = await transcribeAudio(req.file.path);
    scribeRecord.transcript = transcript;

    // Generate SOAP notes from transcript
    const soapNotes = await generateSoapNotes(transcript);
    scribeRecord.soapNotes = soapNotes;

    await scribeRecord.save();

    res.json({
      success: true,
      data: {
        scribeRecordId: scribeRecord._id,
        transcript: scribeRecord.transcript,
        soapNotes: scribeRecord.soapNotes
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing audio', error: error.message });
  }
};

/**
 * Process a live transcript and generate SOAP notes
 */
exports.processTranscriptAndGenerateSoap = async (req, res) => {
  try {
    const { scribeRecordId } = req.params;
    const { transcript } = req.body;
    const userId = req.user.id;

    if (!transcript || !transcript.trim()) {
      return res.status(400).json({ message: 'Transcript is required' });
    }

    const scribeRecord = await ScribeRecord.findById(scribeRecordId);
    if (!scribeRecord) {
      return res.status(404).json({ message: 'Scribe record not found' });
    }

    if (scribeRecord.nurseId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    scribeRecord.transcript = transcript.trim();
    const soapNotes = await generateSoapNotes(scribeRecord.transcript);
    scribeRecord.soapNotes = soapNotes;

    await scribeRecord.save();

    return res.json({
      success: true,
      data: {
        scribeRecordId: scribeRecord._id,
        transcript: scribeRecord.transcript,
        soapNotes: scribeRecord.soapNotes,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error processing transcript', error: error.message });
  }
};

/**
 * Get scribe records for a patient (nurse or doctor)
 */
exports.getScribeRecordsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Access control
    if (userRole === 'nurse') {
      const canAccess = await canNurseAccessPatient(userId, patientId);
      if (!canAccess) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (userRole === 'doctor') {
      // Doctor can only see records for their patients
      if (patient.assignedDoctorId.toString() !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    const records = await ScribeRecord.find({ patientId })
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' });
    
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching scribe records', error: error.message });
  }
};

/**
 * Get scribe records assigned to the logged-in doctor
 */
exports.getAssignedScribeRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const filter = { doctorId: userId };
    if (status) {
      filter.status = status;
    }

    const records = await ScribeRecord.find(filter)
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' })
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: records });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching assigned scribe records', error: error.message });
  }
};

/**
 * Get single scribe record
 */
exports.getScribeRecord = async (req, res) => {
  try {
    const { scribeRecordId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const scribeRecord = await ScribeRecord.findById(scribeRecordId)
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' });
    
    if (!scribeRecord) {
      return res.status(404).json({ message: 'Scribe record not found' });
    }

    // Access control
    if (userRole === 'nurse' && scribeRecord.nurseId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (userRole === 'doctor' && scribeRecord.doctorId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json({ success: true, data: scribeRecord });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching scribe record', error: error.message });
  }
};

/**
 * Send scribe record to doctor
 */
exports.sendScribeToDoctor = async (req, res) => {
  try {
    const { scribeRecordId } = req.params;
    const userId = req.user.id;

    const scribeRecord = await ScribeRecord.findById(scribeRecordId);
    if (!scribeRecord) {
      return res.status(404).json({ message: 'Scribe record not found' });
    }

    // Only the nurse who created this record can send it
    if (scribeRecord.nurseId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (scribeRecord.status !== 'draft') {
      return res.status(400).json({ message: 'Record can only be sent from draft status' });
    }

    scribeRecord.status = 'sent';
    await scribeRecord.save();

    res.json({ success: true, data: scribeRecord, message: 'Scribe sent to doctor' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending scribe', error: error.message });
  }
};

/**
 * Doctor marks scribe as reviewed
 */
exports.markScribeReviewed = async (req, res) => {
  try {
    const { scribeRecordId } = req.params;
    const userId = req.user.id;

    const scribeRecord = await ScribeRecord.findById(scribeRecordId);
    if (!scribeRecord) {
      return res.status(404).json({ message: 'Scribe record not found' });
    }

    // Only the assigned doctor can mark as reviewed
    if (scribeRecord.doctorId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (scribeRecord.status !== 'sent') {
      return res.status(400).json({ message: 'Only records in "sent" status can be marked as reviewed' });
    }

    scribeRecord.status = 'reviewed';
    await scribeRecord.save();

    res.json({ success: true, data: scribeRecord, message: 'Scribe marked as reviewed' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating scribe', error: error.message });
  }
};
