const mongoose = require("mongoose");

const auditSchema = new mongoose.Schema({
  actorId:    { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  actorName:  { type: String, default: "system" },
  actorEmail: { type: String, default: "" },
  action:     { type: String, required: true },
  entityType: { type: String, required: true },
  entityId:   { type: String },
  summary:    { type: String, default: "" },
  details:    { type: mongoose.Schema.Types.Mixed },
  ip:         { type: String, default: "" },
  userAgent:  { type: String, default: "" },
}, { timestamps: true });

auditSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
auditSchema.index({ actorId: 1, createdAt: -1 });
auditSchema.index({ action: 1, createdAt: -1 });

// Append-only: disable update and remove
auditSchema.pre(["updateOne", "findOneAndUpdate", "updateMany", "deleteOne", "deleteMany"], function () {
  throw new Error("AuditLog is append-only");
});

module.exports = mongoose.model("AuditLog", auditSchema);
