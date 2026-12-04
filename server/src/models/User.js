const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name:              { type: String, required: true, trim: true },
  email:             { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash:      { type: String, required: true, select: false },
  role:              { type: String, enum: ["admin", "hr", "viewer"], default: "hr" },
  isActive:          { type: Boolean, default: true },
  lastLoginAt:       { type: Date },
  resetTokenHash:    { type: String, select: false },
  resetTokenExpiresAt: { type: Date, select: false },
}, { timestamps: true });

userSchema.methods.verifyPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toSafeObject = function () {
  return { _id: this._id, name: this.name, email: this.email, role: this.role, isActive: this.isActive, createdAt: this.createdAt };
};

userSchema.set("toJSON", {
  transform: (_doc, ret) => { delete ret.passwordHash; delete ret.resetTokenHash; delete ret.resetTokenExpiresAt; return ret; }
});

module.exports = mongoose.model("User", userSchema);
