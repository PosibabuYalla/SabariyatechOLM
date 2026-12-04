const Candidate = require("../models/Candidate");
const Offer     = require("../models/Offer");
const { ok, created, notFound, conflict } = require("../utils/response");
const { log } = require("../utils/audit");

exports.list = async (req, res) => {
  const { q, status, page = 1, limit = 20, sort = "-createdAt" } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (q) filter.$or = [
    { fullName: { $regex: q, $options: "i" } },
    { email:    { $regex: q, $options: "i" } },
    { phone:    { $regex: q, $options: "i" } },
  ];
  const total = await Candidate.countDocuments(filter);
  const items = await Candidate.find(filter)
    .sort(sort).skip((page - 1) * limit).limit(Number(limit)).lean();
  return ok(res, { items, total, page: Number(page), pages: Math.ceil(total / limit) });
};

exports.getOne = async (req, res) => {
  const c = await Candidate.findById(req.params.id).lean();
  if (!c) return notFound(res);
  const offers = await Offer.find({ candidateId: req.params.id })
    .select("jobId designation status offerDate joiningDate").lean();
  return ok(res, { ...c, offers });
};

exports.create = async (req, res) => {
  const existing = await Candidate.findOne({ email: req.body.email?.toLowerCase() });
  if (existing) return conflict(res, "A candidate with this email already exists", { existingId: existing._id });
  const c = await Candidate.create({ ...req.body, createdBy: req.user._id });
  await log({ actor: req.user, action: "candidate.created", entityType: "candidate", entityId: c._id,
    summary: `Created candidate ${c.fullName}`, req });
  return created(res, c);
};

exports.update = async (req, res) => {
  const c = await Candidate.findById(req.params.id);
  if (!c) return notFound(res);
  if (req.body.email && req.body.email.toLowerCase() !== c.email) {
    const dup = await Candidate.findOne({ email: req.body.email.toLowerCase(), _id: { $ne: c._id } });
    if (dup) return conflict(res, "Email already in use by another candidate");
  }
  Object.assign(c, req.body);
  await c.save();
  await log({ actor: req.user, action: "candidate.updated", entityType: "candidate", entityId: c._id,
    summary: `Updated candidate ${c.fullName}`, req });
  return ok(res, c);
};

exports.remove = async (req, res) => {
  const c = await Candidate.findByIdAndDelete(req.params.id);
  if (!c) return notFound(res);
  return ok(res, null, "Candidate deleted");
};
