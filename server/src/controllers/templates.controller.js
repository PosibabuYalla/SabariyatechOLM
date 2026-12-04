const DocumentTemplate = require("../models/DocumentTemplate");
const { ok, created, notFound } = require("../utils/response");
const { log } = require("../utils/audit");

exports.list = async (_req, res) => {
  const items = await DocumentTemplate.find({}).sort({ name: 1 }).lean();
  return ok(res, { items });
};

exports.getOne = async (req, res) => {
  const t = await DocumentTemplate.findById(req.params.id);
  if (!t) return notFound(res);
  return ok(res, t);
};

exports.getActive = async (_req, res) => {
  const t = await DocumentTemplate.findOne({ isActive: true });
  return ok(res, t || {});
};

exports.create = async (req, res) => {
  const t = await DocumentTemplate.create(req.body);
  await log({ actor: req.user, action: "template.created", entityType: "template", entityId: t._id,
    summary: `Created template ${t.name}`, req });
  return created(res, t);
};

exports.update = async (req, res) => {
  const t = await DocumentTemplate.findById(req.params.id);
  if (!t) return notFound(res);
  Object.assign(t, req.body);
  await t.save();
  await log({ actor: req.user, action: "template.updated", entityType: "template", entityId: t._id,
    summary: `Updated template ${t.name}`, req });
  return ok(res, t);
};

exports.remove = async (req, res) => {
  const t = await DocumentTemplate.findByIdAndDelete(req.params.id);
  if (!t) return notFound(res);
  return ok(res, null, "Template deleted");
};

exports.activate = async (req, res) => {
  await DocumentTemplate.updateMany({}, { isActive: false });
  const t = await DocumentTemplate.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
  if (!t) return notFound(res);
  await log({ actor: req.user, action: "template.activated", entityType: "template", entityId: t._id,
    summary: `Activated template ${t.name}`, req });
  return ok(res, t, "Template activated");
};
