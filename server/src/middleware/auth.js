const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { unauthorized, forbidden } = require("../utils/response");

function signAccess(payload) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
  });
}
function signRefresh(payload) {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
  });
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return unauthorized(res);
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.sub).lean();
    if (!user || !user.isActive) return unauthorized(res, "Account inactive or not found");
    req.user = user;
    next();
  } catch {
    return unauthorized(res, "Token expired or invalid");
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) return forbidden(res, "Insufficient permissions");
    next();
  };
}

module.exports = { requireAuth, requireRole, signAccess, signRefresh };
