const DigitizedRecord = require('../models/DigitizedRecord');
const Patient = require('../models/Patient');
const NurseProfile = require('../models/NurseProfile');
const { extractTextFromImage, summarizeDocument } = require('../services/documentSummary.service');

const canNurseAccessPatient = async (nurseId, patientId) => {
  const patient = await Patient.findById(patientId);
  if (!patient) return false;

  const nurseProfile = await NurseProfile.findOne({ userId: nurseId });
  if (!nurseProfile || !nurseProfile.assignedDoctorId) return false;

  return nurseProfile.assignedDoctorId.toString() === patient.assignedDoctorId.toString();
};

/**
 * Create a new digitization record (draft)
 */
exports.createDigitizationRecord = async (req, res) => {
  try {
    const { patientId } = req.body;
    const nurseId = req.user.id;

    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const canAccess = await canNurseAccessPatient(nurseId, patientId);
    if (!canAccess) {
      return res.status(403).json({ message: 'You do not have access to this patient' });
    }

    // Create draft digitization record
    const digitizationRecord = new DigitizedRecord({
      patientId,
      nurseId,
      doctorId: patient.assignedDoctorId,
      status: 'draft'
    });

    await digitizationRecord.save();
    res.status(201).json({ success: true, data: digitizationRecord });
  } catch (error) {
    res.status(500).json({ message: 'Error creating digitization record', error: error.message });
  }
};

/**
 * Upload document and process (extract text + summarize)
 */
exports.uploadDocumentAndProcess = async (req, res) => {
  try {
    const { digitizationRecordId } = req.params;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Get digitization record
    const digitizationRecord = await DigitizedRecord.findById(digitizationRecordId);
    if (!digitizationRecord) {
      return res.status(404).json({ message: 'Digitization record not found' });
    }

    if (digitizationRecord.nurseId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    // Store document file path
    digitizationRecord.documentUrl = `/uploads/documents/${req.file.filename}`;

    // Extract text from document/image
    const extractedText = await extractTextFromImage(req.file.path);
    digitizationRecord.extractedText = extractedText;

    // Summarize document
    const summary = await summarizeDocument(extractedText);
    digitizationRecord.summary = summary;

    await digitizationRecord.save();

    res.json({
      success: true,
      data: {
        digitizationRecordId: digitizationRecord._id,
        extractedText: digitizationRecord.extractedText,
        summary: digitizationRecord.summary
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error processing document', error: error.message });
  }
};

/**
 * Get digitization records for a patient
 */
exports.getDigitizationRecordsByPatient = async (req, res) => {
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
        return res.status(403).json({ message: 'Unauthorized' });
      }
    }

    if (userRole === 'doctor' && patient.assignedDoctorId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const records = await DigitizedRecord.find({ patientId })
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' });
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching digitization records', error: error.message });
  }
};

/**
 * Get digitization records assigned to the logged-in doctor
 */
exports.getAssignedDigitizationRecords = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const filter = { doctorId: userId };
    if (status) {
      filter.status = status;
    }

    const records = await DigitizedRecord.find(filter)
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' })
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: records });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching assigned digitization records', error: error.message });
  }
};

/**
 * Get single digitization record
 */
exports.getDigitizationRecord = async (req, res) => {
  try {
    const { digitizationRecordId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const digitizationRecord = await DigitizedRecord.findById(digitizationRecordId)
      .populate({ path: 'nurseId', select: 'name' })
      .populate({ path: 'doctorId', select: 'name' })
      .populate({ path: 'patientId', select: 'fullName' });
    
    if (!digitizationRecord) {
      return res.status(404).json({ message: 'Digitization record not found' });
    }

    // Access control
    if (userRole === 'nurse' && digitizationRecord.nurseId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    if (userRole === 'doctor' && digitizationRecord.doctorId._id.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    res.json({ success: true, data: digitizationRecord });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching digitization record', error: error.message });
  }
};

/**
 * Send digitization record to doctor
 */
exports.sendDigitizationToDoctor = async (req, res) => {
  try {
    const { digitizationRecordId } = req.params;
    const userId = req.user.id;

    const digitizationRecord = await DigitizedRecord.findById(digitizationRecordId);
    if (!digitizationRecord) {
      return res.status(404).json({ message: 'Digitization record not found' });
    }

    if (digitizationRecord.nurseId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (digitizationRecord.status !== 'draft') {
      return res.status(400).json({ message: 'Record can only be sent from draft status' });
    }

    digitizationRecord.status = 'sent';
    await digitizationRecord.save();

    res.json({ success: true, data: digitizationRecord, message: 'Digitization sent to doctor' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending digitization', error: error.message });
  }
};

/**
 * Doctor marks digitization as reviewed
 */
exports.markDigitizationReviewed = async (req, res) => {
  try {
    const { digitizationRecordId } = req.params;
    const userId = req.user.id;

    const digitizationRecord = await DigitizedRecord.findById(digitizationRecordId);
    if (!digitizationRecord) {
      return res.status(404).json({ message: 'Digitization record not found' });
    }

    if (digitizationRecord.doctorId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    if (digitizationRecord.status !== 'sent') {
      return res.status(400).json({ message: 'Only sent records can be marked as reviewed' });
    }

    digitizationRecord.status = 'reviewed';
    await digitizationRecord.save();

    res.json({ success: true, data: digitizationRecord, message: 'Digitization marked as reviewed' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating digitization', error: error.message });
  }
};
