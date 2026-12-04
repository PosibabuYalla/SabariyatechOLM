const mongoose = require("mongoose");

const ftPtBlock = {
  monthlySalary:  { type: Number, default: 0 },
  monthlyTarget:  { type: Number, default: 0 },
  workingDays:    { type: String, default: "Monday – Friday" },
  workingHours:   { type: String, default: "9:00 AM – 6:00 PM" },
  weeklyOff:      { type: String, default: "Sunday" },
  probationPeriod:{ type: String, default: "3 months" },
  noticePeriod:   { type: String, default: "30 days" },
};

const designationSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  roleCode:        { type: String, required: true, unique: true, uppercase: true, trim: true },
  department:      { type: String, default: "" },
  description:     { type: String, default: "" },
  responsibilities:{ type: [String], default: [] },
  isActive:        { type: Boolean, default: true },
  roleCodeLocked:  { type: Boolean, default: false },

  ft: ftPtBlock,
  pt: ftPtBlock,
  performance: {
    companyCommissionPct:  { type: Number, default: 0 },
    selfCommissionPct:     { type: Number, default: 0 },
    eligibility:           { type: String, default: "" },
    calculation:           { type: String, default: "" },
    payoutFrequency:       { type: String, default: "Monthly" },
    payoutConditions:      { type: String, default: "" },
    projectClosure:        { type: String, default: "" },
  },
}, { timestamps: true });

designationSchema.index({ name: 1 });

module.exports = mongoose.model("Designation", designationSchema);
