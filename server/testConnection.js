const mongoose = require("mongoose");
require("dotenv").config();

const testConnection = async () => {
  console.log("Testing MongoDB Connection...");
  console.log("Connection String:", process.env.MONGODB_URI?.substring(0, 50) + "...");

  try {
    // Try strict SSL first
    console.log("\n[1] Attempting with strict SSL...");
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("✅ Connected with strict SSL!");
    await mongoose.disconnect();
  } catch (error) {
    console.log("❌ Strict SSL failed:", error.message.substring(0, 100));

    try {
      // Try with SSL disabled
      console.log("\n[2] Attempting with SSL disabled...");
      const uri = process.env.MONGODB_URI.replace("mongodb+srv://", "mongodb+srv://");
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        tlsAllowInvalidCertificates: true,
        tlsAllowInvalidHostnames: true,
      });
      console.log("✅ Connected with relaxed SSL!");
      await mongoose.disconnect();
    } catch (error2) {
      console.log("❌ Relaxed SSL failed:", error2.message.substring(0, 100));

      try {
        // Try switching to non-srv
        console.log("\n[3] Attempting direct connection (non-srv)...");
        const directUri = process.env.MONGODB_URI.replace("mongodb+srv://", "mongodb://").split("?")[0];
        await mongoose.connect(directUri, {
          serverSelectionTimeoutMS: 5000,
          ssl: false,
        });
        console.log("✅ Connected with direct connection!");
        await mongoose.disconnect();
      } catch (error3) {
        console.log("❌ Direct connection failed:", error3.message.substring(0, 100));
        console.log("\n⚠️  All connection methods failed. Possible issues:");
        console.log("  1. Check if MongoDB Atlas credentials are correct");
        console.log("  2. Check if IP whitelist includes your IP");
        console.log("  3. Check if network allows MongoDB port 27017");
        console.log("  4. Try updating .env with a new connection string from Atlas");
      }
    }
  }
};

testConnection();
