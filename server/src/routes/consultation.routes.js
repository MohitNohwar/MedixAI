const express = require("express");
const router = express.Router();

const {
  createConsultation,
  getConsultationsByPatient,
  updateConsultationStatus,
} = require("../controllers/consultation.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");

router.post(
  "/",
  authMiddleware,
  roleMiddleware("nurse"),
  createConsultation
);

router.get(
  "/patient/:patientId",
  authMiddleware,
  roleMiddleware("doctor", "nurse", "admin"),
  getConsultationsByPatient
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("doctor", "nurse"),
  updateConsultationStatus
);

module.exports = router;