const Consultation = require("../models/Consultation");
const Patient = require("../models/Patient");
const NurseProfile = require("../models/NurseProfile");

const createConsultation = async (req, res) => {
  try {
    const { patientId, symptoms, notes, diagnosis } = req.body;

    if (!patientId) {
      return res.status(400).json({
        success: false,
        message: "patientId is required",
      });
    }

    const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

    if (!nurseProfile || !nurseProfile.assignedDoctorId) {
      return res.status(400).json({
        success: false,
        message: "Nurse is not assigned to any doctor",
      });
    }

    const patient = await Patient.findById(patientId);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (
      patient.assignedDoctorId.toString() !==
      nurseProfile.assignedDoctorId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only create consultation for patients under your assigned doctor",
      });
    }

    const consultation = await Consultation.create({
      patientId,
      doctorId: nurseProfile.assignedDoctorId,
      nurseId: req.user.id,
      symptoms,
      notes,
      diagnosis,
      status: "ongoing",
    });

    return res.status(201).json({
      success: true,
      message: "Consultation created successfully",
      data: consultation,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while creating consultation",
      error: error.message,
    });
  }
};

const getConsultationsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;

    const patient = await Patient.findById(patientId);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (
      req.user.role === "doctor" &&
      patient.assignedDoctorId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view these consultations",
      });
    }

    if (req.user.role === "nurse") {
      const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

      if (
        !nurseProfile ||
        !nurseProfile.assignedDoctorId ||
        patient.assignedDoctorId.toString() !==
          nurseProfile.assignedDoctorId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to view these consultations",
        });
      }
    }

    const consultations = await Consultation.find({ patientId })
      .populate("patientId", "fullName age gender phone")
      .populate("doctorId", "name email role")
      .populate("nurseId", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Consultations fetched successfully",
      data: consultations,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching consultations",
      error: error.message,
    });
  }
};

const updateConsultationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, diagnosis, notes, symptoms } = req.body;

    const consultation = await Consultation.findById(id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: "Consultation not found",
      });
    }

    if (req.user.role === "doctor") {
      if (consultation.doctorId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to update this consultation",
        });
      }
    }

    if (req.user.role === "nurse") {
      if (consultation.nurseId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to update this consultation",
        });
      }
    }

    if (status !== undefined) consultation.status = status;
    if (diagnosis !== undefined) consultation.diagnosis = diagnosis;
    if (notes !== undefined) consultation.notes = notes;
    if (symptoms !== undefined) consultation.symptoms = symptoms;

    await consultation.save();

    const updatedConsultation = await Consultation.findById(id)
      .populate("patientId", "fullName age gender phone")
      .populate("doctorId", "name email role")
      .populate("nurseId", "name email role");

    return res.status(200).json({
      success: true,
      message: "Consultation updated successfully",
      data: updatedConsultation,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while updating consultation",
      error: error.message,
    });
  }
};

module.exports = {
  createConsultation,
  getConsultationsByPatient,
  updateConsultationStatus,
};