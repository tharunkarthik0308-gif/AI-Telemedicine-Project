const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
  patientEmail: String,
  doctorEmail: String,
  reportName: String,
  filePath: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Report", ReportSchema);