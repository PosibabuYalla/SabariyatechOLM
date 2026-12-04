const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const User    = require("../models/User");
const { signAccess, signRefresh } = require("../middleware/auth");
const { ok, fail, unauthorized, created } = require("../utils/response");
const { log } = require("../utils/audit");

const REFRESH_COOKIE = "refreshToken";
const COOKIE_OPTS = {
  httpOnly: true,
  secure:   process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge:   7 * 24 * 60 * 60 * 1000,
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() }).select("+passwordHash");
  if (!user || !user.isActive) return unauthorized(res, "Invalid credentials");
  const valid = await user.verifyPassword(password);
  if (!valid) return unauthorized(res, "Invalid credentials");

  user.lastLoginAt = new Date();
  await user.save();

  const payload = { sub: user._id, role: user.role };
  const accessToken  = signAccess(payload);
  const refreshToken = signRefresh(payload);

  res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTS);
  await log({ actor: user, action: "user.login", entityType: "user", entityId: user._id, summary: "Login", req });
  return ok(res, { accessToken, user: user.toSafeObject() });
};

exports.refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return unauthorized(res);
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.isActive) return unauthorized(res);
    const accessToken = signAccess({ sub: user._id, role: user.role });
    return ok(res, { accessToken });
  } catch {
    return unauthorized(res, "Refresh token expired");
  }
};

exports.logout = (req, res) => {
  res.clearCookie(REFRESH_COOKIE);
  return ok(res, null, "Logged out");
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  return ok(res, user);
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return fail(res, "Email already registered", 409);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role: role || "hr" });
  await log({ actor: req.user, action: "user.invited", entityType: "user", entityId: user._id, summary: `Invited ${email}`, req });
  return created(res, user.toSafeObject(), "User created");
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+passwordHash");
  if (!user) return fail(res, "User not found", 404);
  const valid = await user.verifyPassword(currentPassword);
  if (!valid) return fail(res, "Current password incorrect", 400);
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  return ok(res, null, "Password changed");
};
