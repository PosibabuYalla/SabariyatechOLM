const CompanySettings = require("../models/CompanySettings");
const { ok } = require("../utils/response");
const { log } = require("../utils/audit");
const { saveFile } = require("../services/upload.service");

exports.get = async (_req, res) => {
  const settings = await CompanySettings.getSingleton();
  return ok(res, settings);
};

exports.update = async (req, res) => {
  const settings = await CompanySettings.getSingleton();
  const prev = settings.toObject();
  Object.assign(settings, req.body);
  await settings.save();
  await log({ actor: req.user, action: "company.updated", entityType: "company", entityId: "company_settings",
    summary: "Company settings updated", details: { prev, next: settings.toObject() }, req });
  return ok(res, settings);
};

exports.uploadLogo = async (req, res) => {
  const url = await saveFile(req.file, "logos");
  const settings = await CompanySettings.getSingleton();
  settings.logoUrl = url;
  await settings.save();
  return ok(res, { logoUrl: url });
};

exports.uploadSignature = async (req, res) => {
  const url = await saveFile(req.file, "signatures");
  const settings = await CompanySettings.getSingleton();
  settings.signatureUrl = url;
  await settings.save();
  return ok(res, { signatureUrl: url });
};
