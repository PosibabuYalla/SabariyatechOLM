const Designation = require("../models/Designation");
const Offer       = require("../models/Offer");
const { ok, created, notFound, fail } = require("../utils/response");
const { log } = require("../utils/audit");

exports.list = async (req, res) => {
  const { q, active } = req.query;
  const filter = {};
  if (active !== undefined) filter.isActive = active === "true";
  if (q) filter.$or = [
    { name: { $regex: q, $options: "i" } },
    { roleCode: { $regex: q, $options: "i" } },
    { department: { $regex: q, $options: "i" } },
  ];
  const items = await Designation.find(filter).sort({ name: 1 }).lean();
  return ok(res, { items, total: items.length });
};

exports.getOne = async (req, res) => {
  const d = await Designation.findById(req.params.id);
  if (!d) return notFound(res);
  return ok(res, d);
};

exports.create = async (req, res) => {
  const d = await Designation.create(req.body);
  await log({ actor: req.user, action: "designation.created", entityType: "designation", entityId: d._id,
    summary: `Created designation ${d.name}`, req });
  return created(res, d);
};

exports.update = async (req, res) => {
  const d = await Designation.findById(req.params.id);
  if (!d) return notFound(res);

  // lock roleCode once an offer references it
  if (req.body.roleCode && req.body.roleCode !== d.roleCode) {
    const hasOffer = await Offer.exists({ roleCode: d.roleCode });
    if (hasOffer) return fail(res, "Role code cannot be changed after offers have been issued against it", 409);
  }

  const prev = d.toObject();
  Object.assign(d, req.body);
  await d.save();

  await log({ actor: req.user, action: "compensation.updated", entityType: "designation", entityId: d._id,
    summary: `Updated designation ${d.name}`, details: { prev, next: d.toObject() }, req });
  return ok(res, d);
};

exports.toggleStatus = async (req, res) => {
  const d = await Designation.findById(req.params.id);
  if (!d) return notFound(res);
  d.isActive = !d.isActive;
  await d.save();
  return ok(res, { isActive: d.isActive });
};

exports.remove = async (req, res) => {
  const d = await Designation.findById(req.params.id);
  if (!d) return notFound(res);
  const hasOffer = await Offer.exists({ roleCode: d.roleCode });
  if (hasOffer) return fail(res, "Cannot delete designation with existing offers. Deactivate it instead.", 409);
  await d.deleteOne();
  return ok(res, null, "Designation deleted");
};
