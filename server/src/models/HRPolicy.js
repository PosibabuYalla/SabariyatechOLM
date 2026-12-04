const mongoose = require("mongoose");

const CATEGORIES = [
  "Compensation Policy",
  "Performance Expectations",
  "Roles and Responsibilities",
  "Confidentiality",
  "Intellectual Property",
  "Code of Conduct",
  "Data Protection",
  "Working Conditions",
  "Leave Policy",
  "Notice Period",
  "Termination Conditions",
  "Offer Acceptance",
  "Offer Withdrawal",
];

const CATEGORY_ORDER = Object.fromEntries(CATEGORIES.map((c, i) => [c, i]));

const policySchema = new mongoose.Schema({
  name:             { type: String, required: true, trim: true },
  category:         { type: String, enum: CATEGORIES, required: true },
  content:          { type: String, required: true },
  designations:     { type: [String], default: [] },
  employmentTypes:  { type: [String], default: [] },
  compensationModels:{ type: [String], default: [] },
  isActive:         { type: Boolean, default: true },
  version:          { type: Number, default: 1 },
}, { timestamps: true });

policySchema.statics.CATEGORIES = CATEGORIES;
policySchema.statics.CATEGORY_ORDER = CATEGORY_ORDER;

// resolve applicable policies for an offer
policySchema.statics.resolve = async function ({ designation, employmentType, compensationModel }) {
  const policies = await this.find({ isActive: true });
  return policies
    .filter(p => {
      const dOk = !p.designations.length || p.designations.includes(designation);
      const eOk = !p.employmentTypes.length || p.employmentTypes.includes(employmentType);
      const cOk = !p.compensationModels.length || p.compensationModels.includes(compensationModel);
      return dOk && eOk && cOk;
    })
    .sort((a, b) => {
      const diff = (CATEGORY_ORDER[a.category] ?? 99) - (CATEGORY_ORDER[b.category] ?? 99);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });
};

module.exports = mongoose.model("HRPolicy", policySchema);
