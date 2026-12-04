const mongoose = require("mongoose");

const templateSchema = new mongoose.Schema({
  name:             { type: String, required: true, default: "Default Template" },
  introParagraph:   { type: String, default: "" },
  headerNote:       { type: String, default: "" },
  footerNote:       { type: String, default: "" },
  closingParagraph: { type: String, default: "" },
  signatureLayout:  { type: String, enum: ["side-by-side", "stacked"], default: "side-by-side" },
  acceptanceDays:   { type: Number, default: 7 },
  isActive:         { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model("DocumentTemplate", templateSchema);
