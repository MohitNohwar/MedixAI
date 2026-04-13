const bcrypt = require("bcryptjs");
const User = require("../models/User");
const DoctorProfile = require("../models/DoctorProfile");
const NurseProfile = require("../models/NurseProfile");

const createDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, department, hospitalName } =
      req.body;

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password, and specialization are required",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "doctor",
      status: "active",
    });

    const doctorProfile = await DoctorProfile.create({
      userId: newUser._id,
      specialization,
      department,
      hospitalName,
    });

    return res.status(201).json({
      success: true,
      message: "Doctor created successfully",
      data: {
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
        },
        doctorProfile,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while creating doctor",
      error: error.message,
    });
  }
};

const createNurse = async (req, res) => {
  try {
    const { name, email, password, department, shiftTiming } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required",
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: "nurse",
      status: "active",
    });

    const nurseProfile = await NurseProfile.create({
      userId: newUser._id,
      department,
      shiftTiming,
    });

    return res.status(201).json({
      success: true,
      message: "Nurse created successfully",
      data: {
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
        },
        nurseProfile,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while creating nurse",
      error: error.message,
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching users",
      error: error.message,
    });
  }
};

const assignNurseToDoctor = async (req, res) => {
  try {
    const { nurseUserId, doctorUserId } = req.body;

    if (!nurseUserId || !doctorUserId) {
      return res.status(400).json({
        success: false,
        message: "nurseUserId and doctorUserId are required",
      });
    }

    // Check if nurse exists
    const nurse = await User.findOne({
      _id: nurseUserId,
      role: "nurse",
    });

    if (!nurse) {
      return res.status(404).json({
        success: false,
        message: "Nurse not found",
      });
    }

    // Check if doctor exists
    const doctor = await User.findOne({
      _id: doctorUserId,
      role: "doctor",
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    // Find nurse profile and update
    const nurseProfile = await NurseProfile.findOne({ userId: nurseUserId });

    if (!nurseProfile) {
      return res.status(404).json({
        success: false,
        message: "Nurse profile not found. Please ensure the nurse was created properly.",
      });
    }

    nurseProfile.assignedDoctorId = doctorUserId;
    await nurseProfile.save();

    return res.status(200).json({
      success: true,
      message: "Nurse assigned to doctor successfully",
      data: nurseProfile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while assigning nurse to doctor",
      error: error.message,
    });
  }
};

const syncNurseProfiles = async (req, res) => {
  try {
    // Find all nurses
    const nurses = await User.find({ role: "nurse" });

    let createdCount = 0;
    const results = [];

    for (const nurse of nurses) {
      // Check if nurse profile exists
      const existingProfile = await NurseProfile.findOne({ userId: nurse._id });

      if (!existingProfile) {
        // Create missing nurse profile
        const newProfile = await NurseProfile.create({
          userId: nurse._id,
          department: "",
          shiftTiming: "",
        });
        createdCount++;
        results.push({
          nurseName: nurse.name,
          status: "created",
          profileId: newProfile._id,
        });
      } else {
        results.push({
          nurseName: nurse.name,
          status: "exists",
          profileId: existingProfile._id,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Sync complete. Created ${createdCount} new profiles.`,
      data: {
        createdCount,
        totalNurses: nurses.length,
        results,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while syncing nurse profiles",
      error: error.message,
    });
  }
};

module.exports = {
  createDoctor,
  createNurse,
  getAllUsers,
  assignNurseToDoctor,
  syncNurseProfiles,
};