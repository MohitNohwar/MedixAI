const Patient = require("../models/Patient");
const NurseProfile = require("../models/NurseProfile");

const createPatient = async (req, res) => {
  try {
    const {
      fullName,
      age,
      gender,
      phone,
      address,
      bloodGroup,
      allergies,
      chronicDiseases,
      // emergencyContactName,
      emergencyContactPhone,
    } = req.body;

    if (!fullName || !age || !gender || !phone) {
      return res.status(400).json({
        success: false,
        message: "fullName, age, gender, and phone are required",
      });
    }

    const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

    if (!nurseProfile || !nurseProfile.assignedDoctorId) {
      return res.status(400).json({
        success: false,
        message: "Nurse is not assigned to any doctor",
      });
    }

    const newPatient = await Patient.create({
      fullName,
      age,
      gender,
      phone,
      address,
      bloodGroup,
      allergies: allergies
        ? allergies.split(",").map((item) => item.trim()).filter(Boolean)
        : [],
      chronicDiseases: chronicDiseases
        ? chronicDiseases.split(",").map((item) => item.trim()).filter(Boolean)
        : [],
      // emergencyContactName,
      emergencyContactPhone,
      assignedDoctorId: nurseProfile.assignedDoctorId,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Patient created successfully",
      data: newPatient,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while creating patient",
      error: error.message,
    });
  }
};

const getAllPatients = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === "doctor") {
      query.assignedDoctorId = req.user.id;
    }

    if (req.user.role === "nurse") {
      const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

      if (!nurseProfile || !nurseProfile.assignedDoctorId) {
        return res.status(200).json({
          success: true,
          message: "No assigned doctor found for nurse",
          data: [],
        });
      }

      query.assignedDoctorId = nurseProfile.assignedDoctorId;
    }

    const patients = await Patient.find(query)
      .populate("assignedDoctorId", "name email role")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Patients fetched successfully",
      data: patients,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching patients",
      error: error.message,
    });
  }
};

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findById(id)
      .populate("assignedDoctorId", "name email role")
      .populate("createdBy", "name email role");

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (req.user.role === "doctor" && patient.assignedDoctorId?._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to access this patient",
      });
    }

    if (req.user.role === "nurse") {
      const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

      if (
        !nurseProfile ||
        !nurseProfile.assignedDoctorId ||
        patient.assignedDoctorId?._id.toString() !== nurseProfile.assignedDoctorId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to access this patient",
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Patient fetched successfully",
      data: patient,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching patient",
      error: error.message,
    });
  }
};

const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await Patient.findById(id);

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (req.user.role === "doctor" && patient.assignedDoctorId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this patient",
      });
    }

    if (req.user.role === "nurse") {
      const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });

      if (
        !nurseProfile ||
        !nurseProfile.assignedDoctorId ||
        patient.assignedDoctorId.toString() !== nurseProfile.assignedDoctorId.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to update this patient",
        });
      }
    }

    const allowedFields = [
      "fullName",
      "age",
      "gender",
      "phone",
      "address",
      "bloodGroup",
      "allergies",
      "chronicDiseases",
      // "emergencyContactName",
      "emergencyContactPhone",
      "assignedDoctorId",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (
          (field === "allergies" || field === "chronicDiseases") &&
          typeof req.body[field] === "string"
        ) {
          patient[field] = req.body[field]
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
        } else {
          patient[field] = req.body[field];
        }
      }
    });

    if (req.user.role === "nurse") {
      const nurseProfile = await NurseProfile.findOne({ userId: req.user.id });
      patient.assignedDoctorId = nurseProfile.assignedDoctorId;
    }

    await patient.save();

    const updatedPatient = await Patient.findById(id)
      .populate("assignedDoctorId", "name email role")
      .populate("createdBy", "name email role");

    return res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: updatedPatient,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while updating patient",
      error: error.message,
    });
  }
};

module.exports = {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
};