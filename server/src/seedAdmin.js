const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const { connectDB } = require("./config/db");

const seedUsers = async () => {
  try {
    // Connect to primary DB or fallback to in-memory
    await connectDB();

    const users = [
      {
        name: "Mohit Chaudhary",
        email: "admin@medix.com",
        password: await bcrypt.hash("123456", 10),
        role: "admin",
        status: "active",
      },
      {
        name: "Dr. Sharma",
        email: "doctor@medix.com",
        password: await bcrypt.hash("123456", 10),
        role: "doctor",
        status: "active",
      },
      {
        name: "Nurse Priya",
        email: "nurse@medix.com",
        password: await bcrypt.hash("123456", 10),
        role: "nurse",
        status: "active",
      },
    ];

    await User.deleteMany({});
    await User.insertMany(users);

    console.log("Users seeded successfully");
    console.log("Demo login credentials:");
    console.log("- admin@medix.com / 123456");
    console.log("- doctor@medix.com / 123456");
    console.log("- nurse@medix.com / 123456");
    process.exit();
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedUsers();