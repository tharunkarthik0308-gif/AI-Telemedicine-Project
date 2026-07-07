const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
  },

  password: {
    type: String,
    required: true,
  },

  role: {
    type: String,
    enum: ["patient", "doctor"],
    default: "patient",
  },

  avatar: {
    type: String,
    default: "",
  },

  specialization: {
    type: String,
    default: "",
  },

  hospital: {
    type: String,
    default: "",
  },
},
{
  timestamps: true,
}
);

module.exports = mongoose.model("User", UserSchema);