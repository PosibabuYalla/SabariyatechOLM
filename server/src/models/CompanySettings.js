const mongoose = require("mongoose");

const SINGLETON_ID = "company_settings";

const companySchema = new mongoose.Schema({
  _id:                  { type: String, default: SINGLETON_ID },
  companyName:          { type: String, default: "SabariyaTech" },
  logoUrl:              { type: String, default: "" },
  address: {
    line1:   { type: String, default: "" },
    city:    { type: String, default: "" },
    state:   { type: String, default: "" },
    pincode: { type: String, default: "" },
    country: { type: String, default: "India" },
  },
  email:                { type: String, default: "" },
  phone:                { type: String, default: "" },
  website:              { type: String, default: "" },
  signatoryName:        { type: String, default: "" },
  signatoryDesignation: { type: String, default: "" },
  signatureUrl:         { type: String, default: "" },
  signatureMode:        { type: String, enum: ["blank", "image"], default: "blank" },
  acceptanceDays:       { type: Number, default: 7 },
  footerNote:           { type: String, default: "" },
}, { timestamps: true });

companySchema.statics.getSingleton = async function () {
  let doc = await this.findById(SINGLETON_ID);
  if (!doc) doc = await this.create({ _id: SINGLETON_ID });
  return doc;
};

module.exports = mongoose.model("CompanySettings", companySchema);
