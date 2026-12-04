const mongoose = require("mongoose");

const jobSequenceSchema = new mongoose.Schema({
  roleCode:   { type: String, required: true, unique: true, uppercase: true },
  lastNumber: { type: Number, default: 0 },
});

module.exports = mongoose.model("JobSequence", jobSequenceSchema);
