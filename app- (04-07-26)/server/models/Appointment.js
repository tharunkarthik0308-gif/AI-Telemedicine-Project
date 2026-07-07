const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema({
    patientName: String,
    patientEmail: String,

    doctorName: String,
    doctorEmail: String,

    date: String,
    time: String,

    status: {
        type: String,
        default: "Pending"
    }
});

module.exports = mongoose.model(
    "Appointment",
    AppointmentSchema
);