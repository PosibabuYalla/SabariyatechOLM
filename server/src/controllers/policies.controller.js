const HRPolicy = require("../models/HRPolicy");
const { ok, created, notFound } = require("../utils/response");
const { log } = require("../utils/audit");

exports.list = async (req, res) => {
  const { q, category, active, designation, employmentType, compensationModel } = req.query;
  const filter = {};
  if (active !== undefined) filter.isActive = active === "true";
  if (category) filter.category = category;
  if (q) filter.$or = [{ name: { $regex: q, $options: "i" } }, { content: { $regex: q, $options: "i" } }];
  const items = await HRPolicy.find(filter).sort({ category: 1, name: 1 }).lean();
  return ok(res, { items, total: items.length });
};

exports.resolve = async (req, res) => {
  const { designation, employmentType, compensationModel } = req.query;
  const policies = await HRPolicy.resolve({ designation, employmentType, compensationModel });
  return ok(res, { items: policies });
};

exports.getOne = async (req, res) => {
  const p = await HRPolicy.findById(req.params.id);
  if (!p) return notFound(res);
  return ok(res, p);
};

exports.create = async (req, res) => {
  const p = await HRPolicy.create(req.body);
  await log({ actor: req.user, action: "policy.created", entityType: "policy", entityId: p._id,
    summary: `Created policy ${p.name}`, req });
  return created(res, p);
};

exports.update = async (req, res) => {
  const p = await HRPolicy.findById(req.params.id);
  if (!p) return notFound(res);
  const prev = p.toObject();
  Object.assign(p, req.body);
  p.version += 1;
  await p.save();
  await log({ actor: req.user, action: "policy.updated", entityType: "policy", entityId: p._id,
    summary: `Updated policy ${p.name}`, details: { prev, next: p.toObject() }, req });
  return ok(res, p);
};

exports.remove = async (req, res) => {
  const p = await HRPolicy.findByIdAndDelete(req.params.id);
  if (!p) return notFound(res);
  return ok(res, null, "Policy deleted");
};

exports.categories = (_req, res) => ok(res, { categories: HRPolicy.schema.statics.CATEGORIES });
