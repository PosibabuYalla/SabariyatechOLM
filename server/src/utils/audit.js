const AuditLog = require("../models/AuditLog");

async function log({ actor, action, entityType, entityId, summary, details = {}, req = null }) {
  try {
    await AuditLog.create({
      actorId:    actor?._id,
      actorName:  actor?.name  || "system",
      actorEmail: actor?.email || "",
      action,
      entityType,
      entityId:   entityId?.toString() || "",
      summary,
      details,
      ip:         req?.ip || "",
      userAgent:  req?.headers?.["user-agent"] || "",
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
}

module.exports = { log };
