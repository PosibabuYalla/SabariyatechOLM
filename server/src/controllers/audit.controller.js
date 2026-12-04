const AuditLog = require("../models/AuditLog");
const { ok } = require("../utils/response");

exports.list = async (req, res) => {
  const { entityType, entityId, action, from, to, page = 1, limit = 30 } = req.query;
  const filter = {};
  if (entityType) filter.entityType = entityType;
  if (entityId)   filter.entityId   = entityId;
  if (action)     filter.action     = { $regex: action, $options: "i" };
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(to);
  }
  const total = await AuditLog.countDocuments(filter);
  const items = await AuditLog.find(filter)
    .sort({ createdAt: -1 }).skip((page-1)*limit).limit(Number(limit)).lean();
  return ok(res, { items, total, page: Number(page), pages: Math.ceil(total/limit) });
};
