const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const patientRoutes = require("./routes/patient.route");
const consultationRoutes = require("./routes/consultation.routes");
const scribeRoutes = require("./routes/scribe.routes");
const digitizationRoutes = require("./routes/digitization.routes");


const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.send("MediX AI Pro backend is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/consultations", consultationRoutes);
app.use("/api/scribe", scribeRoutes);
app.use("/api/digitization", digitizationRoutes);

module.exports = app;