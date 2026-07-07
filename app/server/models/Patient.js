const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema({
  name: String,
  age: Number,
  gender: String,
  phone: String,
  email: String,
  condition: String,
  status: String
});

module.exports = mongoose.model("Patient", PatientSchema);