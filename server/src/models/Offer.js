const mongoose = require("mongoose");

const STATUSES = ["draft", "generated", "issued", "accepted", "rejected", "expired", "withdrawn"];
const TRANSITIONS = {
  draft:     ["generated"],
  generated: ["issued", "draft"],
  issued:    ["accepted", "rejected", "expired", "withdrawn"],
  accepted:  [],
  rejected:  [],
  expired:   [],
  withdrawn: [],
};

const offerSchema = new mongoose.Schema({
  // candidate link + snapshot
  candidateId:   { type: mongoose.Schema.Types.ObjectId, ref: "Candidate" },
  candidateName: { type: String, required: true },
  candidateEmail:{ type: String, required: true },
  candidatePhone:{ type: String, default: "" },
  candidateAddress:    { type: String, default: "" },
  candidateCity:       { type: String, default: "" },
  candidateState:      { type: String, default: "" },
  candidatePincode:    { type: String, default: "" },
  candidateCountry:    { type: String, default: "India" },

  // employment
  jobId:           { type: String, unique: true, required: true },
  designation:     { type: String, required: true },
  roleCode:        { type: String, required: true },
  department:      { type: String, default: "" },
  employmentType:  { type: String, enum: ["Full-Time", "Part-Time"], required: true },
  workArrangement: { type: String, enum: ["Office", "Hybrid", "Remote"], default: "Office" },
  workLocation:    { type: String, default: "" },
  reportingManager:{ type: String, default: "" },
  offerDate:       { type: Date, required: true },
  joiningDate:     { type: Date, required: true },
  probationPeriod: { type: String, default: "3 months" },
  noticePeriod:    { type: String, default: "30 days" },
  workingDays:     { type: String, default: "" },
  workingHours:    { type: String, default: "" },
  weeklyOff:       { type: String, default: "" },

  // compensation
  compensationModel: { type: String, enum: ["Fixed Salary", "Performance-Based"], required: true },
  monthlySalary:     { type: Number, default: 0 },
  monthlyTarget:     { type: Number, default: 0 },
  commissionCompany: { type: Number, default: 0 },
  commissionSelf:    { type: Number, default: 0 },
  commissionEligibility:    { type: String, default: "" },
  commissionCalculation:    { type: String, default: "" },
  commissionPayoutFrequency:{ type: String, default: "Monthly" },
  commissionPayoutConditions:{ type: String, default: "" },
  commissionProjectClosure:  { type: String, default: "" },

  // content
  responsibilities: { type: [String], default: [] },
  terms: [{
    name:     { type: String },
    category: { type: String },
    content:  { type: String },
  }],

  // immutable snapshots
  companySnapshot: {
    name:                 String,
    address:              String,
    email:                String,
    phone:                String,
    website:              String,
    logoUrl:              String,
    signatoryName:        String,
    signatoryDesignation: String,
    signatureUrl:         String,
    signatureMode:        String,
  },
  templateSnapshot: {
    introParagraph:   String,
    closingParagraph: String,
    footerNote:       String,
    signatureLayout:  String,
    acceptanceDays:   Number,
  },

  // status & document
  status:          { type: String, enum: STATUSES, default: "draft" },
  issuedDate:      { type: Date },
  documentVersion: { type: Number, default: 1 },
  versionOf:       { type: mongoose.Schema.Types.ObjectId, ref: "Offer" },
  pdfUrl:          { type: String, default: "" },
  pdfGeneratedAt:  { type: Date },
  notes:           { type: String, default: "" },
  createdBy:       { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

offerSchema.index({ jobId: 1 }, { unique: true });
offerSchema.index({ candidateId: 1, status: 1 });
offerSchema.index({ status: 1, joiningDate: 1 });

offerSchema.statics.STATUSES = STATUSES;
offerSchema.statics.TRANSITIONS = TRANSITIONS;

offerSchema.methods.canTransitionTo = function (next) {
  return TRANSITIONS[this.status]?.includes(next) ?? false;
};

module.exports = mongoose.model("Offer", offerSchema);
