const mongoose = require("mongoose");
const { MONGODB_URI } = require("./env");

let mongoMemoryServer = null;

const connectDB = async () => {
  // First try connecting to configured MongoDB URI (Atlas or external)
  try {
    const options = {
      retryWrites: true,
      w: "majority",
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    };

    if (MONGODB_URI) {
      await mongoose.connect(MONGODB_URI, options);
      console.log("MongoDB connected successfully (configured URI)");
      return mongoose;
    }
  } catch (error) {
    console.warn("Primary MongoDB connection failed:", error.message);
  }

  // Second try: local MongoDB (persistent fallback for development)
  try {
    const localUri = process.env.LOCAL_MONGODB_URI || "mongodb://127.0.0.1:27017/medix_ai";
    await mongoose.connect(localUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log("MongoDB connected successfully (local fallback URI)");
    return mongoose;
  } catch (error) {
    console.warn("Local MongoDB connection failed:", error.message);
  }

  // Fallback: start an in-memory MongoDB for development
  const allowInMemory = process.env.ALLOW_IN_MEMORY_DB === "true" || process.env.NODE_ENV !== "production";
  if (!allowInMemory) {
    throw new Error("MongoDB connection failed and in-memory fallback is disabled (set ALLOW_IN_MEMORY_DB=true to enable). ");
  }

  try {
    console.warn("Starting in-memory MongoDB (mongodb-memory-server) as a fallback for development...");
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoMemoryServer = await MongoMemoryServer.create();
    const uri = mongoMemoryServer.getUri();

    await mongoose.connect(uri);

    console.log("Connected to in-memory MongoDB");
    return mongoose;
  } catch (err) {
    console.error("In-memory MongoDB failed:", err.message);
    throw err;
  }
};

module.exports = { connectDB, mongoMemoryServer, mongoose };