const mongoose = require("mongoose");

const scanReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    heartRate: {
      type: Number,
      required: true,
    },

    stressLevel: {
      type: String,
      required: true,
    },

    faceQuality: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "ScanReport",
  scanReportSchema
);