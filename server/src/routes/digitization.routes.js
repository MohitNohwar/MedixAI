const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const { documentUpload } = require('../utils/fileUpload.middleware');
const digitizationController = require('../controllers/digitization.controller');

// Protect all routes with auth
router.use(authMiddleware);

/**
 * POST /api/digitization/create
 * Nurse creates a new draft digitization record for a patient
 */
router.post('/create', roleMiddleware('nurse'), digitizationController.createDigitizationRecord);

/**
 * POST /api/digitization/upload-and-process
 * Nurse uploads document, backend extracts text and summarizes
 */
router.post('/:digitizationRecordId/upload-and-process', roleMiddleware('nurse'), documentUpload.single('document'), digitizationController.uploadDocumentAndProcess);

/**
 * GET /api/digitization/patient/:patientId
 * Get all digitization records for a patient
 */
router.get('/patient/:patientId', roleMiddleware('nurse', 'doctor'), digitizationController.getDigitizationRecordsByPatient);

/**
 * GET /api/digitization/doctor/assigned
 * Get digitization records assigned to logged-in doctor (optional status filter)
 */
router.get('/doctor/assigned', roleMiddleware('doctor'), digitizationController.getAssignedDigitizationRecords);

/**
 * GET /api/digitization/:digitizationRecordId
 * Get single digitization record
 */
router.post('/:digitizationRecordId/send-to-doctor', roleMiddleware('nurse'), digitizationController.sendDigitizationToDoctor);

/**
 * POST /api/digitization/:digitizationRecordId/mark-reviewed
 * Doctor marks digitization as reviewed
 */
router.post('/:digitizationRecordId/mark-reviewed', roleMiddleware('doctor'), digitizationController.markDigitizationReviewed);

/**
 * GET /api/digitization/:digitizationRecordId
 * Get single digitization record (must be last dynamic route)
 */
router.get('/:digitizationRecordId', roleMiddleware('nurse', 'doctor'), digitizationController.getDigitizationRecord);

module.exports = router;
