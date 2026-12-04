const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema({
  fullName:        { type: String, required: true, trim: true },
  email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:           { type: String, default: "" },
  address:         { type: String, default: "" },
  city:            { type: String, default: "" },
  state:           { type: String, default: "" },
  pincode:         { type: String, default: "" },
  country:         { type: String, default: "India" },
  designation:     { type: String, default: "" },
  department:      { type: String, default: "" },
  applicationDate: { type: Date, default: Date.now },
  source:          { type: String, default: "" },
  experience:      { type: String, default: "" },
  skills:          { type: [String], default: [] },
  notes:           { type: String, default: "" },
  status:          {
    type: String,
    enum: ["new", "screening", "interviewed", "offered", "hired", "rejected"],
    default: "new",
  },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

candidateSchema.index({ fullName: "text", email: "text" });
candidateSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model("Candidate", candidateSchema);
