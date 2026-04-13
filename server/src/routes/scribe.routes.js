const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { audioUpload } = require('../utils/fileUpload.middleware');
const scribeController = require('../controllers/scribe.controller');

// Protect all routes with auth
router.use(authMiddleware);

/**
 * POST /api/scribe/create
 * Nurse creates a new draft scribe record for a patient
 */
router.post('/create', roleMiddleware('nurse'), scribeController.createScribeRecord);

/**
 * POST /api/scribe/:scribeRecordId/upload-and-process
 * Nurse uploads audio, backend transcribes and generates SOAP notes
 */
router.post('/:scribeRecordId/upload-and-process', roleMiddleware('nurse'), audioUpload.single('audio'), scribeController.uploadAudioAndProcess);

/**
 * POST /api/scribe/:scribeRecordId/process-transcript
 * Nurse submits live transcript, backend generates SOAP notes
 */
router.post('/:scribeRecordId/process-transcript', roleMiddleware('nurse'), scribeController.processTranscriptAndGenerateSoap);

/**
 * GET /api/scribe/patient/:patientId
 * Get all scribe records for a patient (nurse or doctor)
 */
router.get('/patient/:patientId', roleMiddleware('nurse', 'doctor'), scribeController.getScribeRecordsByPatient);

/**
 * GET /api/scribe/doctor/assigned
 * Get scribe records assigned to logged-in doctor (optional status filter)
 */
router.get('/doctor/assigned', roleMiddleware('doctor'), scribeController.getAssignedScribeRecords);

/**
 * POST /api/scribe/:scribeRecordId/send-to-doctor
 * Nurse sends scribe record to doctor
 */
router.post('/:scribeRecordId/send-to-doctor', roleMiddleware('nurse'), scribeController.sendScribeToDoctor);

/**
 * POST /api/scribe/:scribeRecordId/mark-reviewed
 * Doctor marks scribe as reviewed
 */
router.post('/:scribeRecordId/mark-reviewed', roleMiddleware('doctor'), scribeController.markScribeReviewed);

/**
 * GET /api/scribe/:scribeRecordId
 * Get single scribe record (MUST BE LAST - dynamic route)
 */
router.get('/:scribeRecordId', roleMiddleware('nurse', 'doctor'), scribeController.getScribeRecord);

module.exports = router;
