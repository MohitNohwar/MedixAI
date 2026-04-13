const express = require("express");
const router = express.Router();

const {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
} = require("../controllers/patient.controller");

const authMiddleware = require("../middlewares/auth.middleware");
const roleMiddleware = require("../middlewares/role.middleware");

router.post(
  "/",
  authMiddleware,
  roleMiddleware("nurse"),
  createPatient
);

router.get(
  "/",
  authMiddleware,
  roleMiddleware("nurse"),
  getAllPatients
);

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("nurse"),
  getPatientById
);

router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("nurse"),
  updatePatient
);

module.exports = router;