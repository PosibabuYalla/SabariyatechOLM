const bcrypt = require("bcryptjs");
const User   = require("../models/User");
const { ok, created, notFound, fail } = require("../utils/response");
const { log } = require("../utils/audit");

exports.list = async (_req, res) => {
  const users = await User.find({}).sort({ name: 1 }).lean();
  return ok(res, { items: users, total: users.length });
};

exports.getOne = async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) return notFound(res);
  return ok(res, user);
};

exports.update = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return notFound(res);
  const { name, role, isActive } = req.body;
  if (name) user.name = name;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  await user.save();
  await log({ actor: req.user, action: "user.updated", entityType: "user", entityId: user._id,
    summary: `Updated user ${user.email}`, req });
  return ok(res, user.toSafeObject());
};

exports.deactivate = async (req, res) => {
  if (req.user._id.toString() === req.params.id)
    return fail(res, "Cannot deactivate your own account", 409);
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!user) return notFound(res);
  return ok(res, { isActive: user.isActive });
};
