const Offer           = require("../models/Offer");
const Candidate       = require("../models/Candidate");
const CompanySettings = require("../models/CompanySettings");
const DocumentTemplate= require("../models/DocumentTemplate");
const HRPolicy        = require("../models/HRPolicy");
const { allocateJobId, peekNextJobId } = require("../services/jobId.service");
const { renderOfferHtml, generatePdf }  = require("../services/pdf.service");
const { ok, created, notFound, fail, conflict } = require("../utils/response");
const { log } = require("../utils/audit");
const { format } = require("date-fns");

// ── ISSUE VALIDATION ──────────────────────────────────────
function validateIssue(offer) {
  const missing = [];
  if (!offer.candidateName?.trim())   missing.push("candidateName");
  if (!offer.candidateEmail?.trim())  missing.push("candidateEmail");
  if (!offer.candidateAddress?.trim()) missing.push("candidateAddress");
  if (!offer.designation?.trim())     missing.push("designation");
  if (!offer.employmentType)          missing.push("employmentType");
  if (!offer.joiningDate)             missing.push("joiningDate");
  if (!offer.offerDate)               missing.push("offerDate");
  if (!offer.companySnapshot?.name)   missing.push("companyName (company settings)");
  if (!offer.companySnapshot?.signatoryName) missing.push("signatoryName (company settings)");
  if (!offer.responsibilities?.length) missing.push("responsibilities (at least one)");
  if (!offer.terms?.length)           missing.push("terms (at least one policy)");
  if (offer.compensationModel === "Fixed Salary" && !offer.monthlySalary)
    missing.push("monthlySalary");
  if (offer.compensationModel === "Performance-Based" && !offer.commissionCompany)
    missing.push("commissionCompany");
  return missing;
}

// ── LIST ──────────────────────────────────────────────────
exports.list = async (req, res) => {
  const { q, status, employmentType, designation, sort = "-createdAt", page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (employmentType) filter.employmentType = employmentType;
  if (designation) filter.designation = { $regex: designation, $options: "i" };
  if (q) filter.$or = [
    { candidateName: { $regex: q, $options: "i" } },
    { jobId: { $regex: q, $options: "i" } },
    { candidateEmail: { $regex: q, $options: "i" } },
  ];
  const total = await Offer.countDocuments(filter);
  const items = await Offer.find(filter).sort(sort).skip((page-1)*limit).limit(Number(limit)).lean();
  return ok(res, { items, total, page: Number(page), pages: Math.ceil(total/limit) });
};

// ── GET ONE ───────────────────────────────────────────────
exports.getOne = async (req, res) => {
  const offer = await Offer.findById(req.params.id).lean();
  if (!offer) return notFound(res);
  return ok(res, offer);
};

// ── NEXT JOB ID ───────────────────────────────────────────
exports.nextJobId = async (req, res) => {
  let { roleCode, designationId } = req.query;
  if (!roleCode && designationId) {
    const Designation = require("../models/Designation");
    const des = await Designation.findById(designationId).lean();
    roleCode = des?.roleCode;
  }
  if (!roleCode) return fail(res, "roleCode or designationId required");
  const id = await peekNextJobId(roleCode);
  return ok(res, { jobId: id });
};

// ── CREATE DRAFT ──────────────────────────────────────────
exports.create = async (req, res) => {
  const body = req.body;

  // auto-resolve compensation from designation if not overridden
  const company  = await CompanySettings.getSingleton();
  const template = await DocumentTemplate.findOne({ isActive: true }).lean() || {};

  const jobId = await allocateJobId(body.roleCode);

  // resolve policies
  const policies = await HRPolicy.resolve({
    designation:       body.designation,
    employmentType:    body.employmentType,
    compensationModel: body.compensationModel,
  });
  const terms = policies.map(p => ({ name: p.name, category: p.category, content: p.content }));

  const companySnapshot = {
    name:                 company.companyName,
    address:              company.address,
    email:                company.email,
    phone:                company.phone,
    website:              company.website,
    logoUrl:              company.logoUrl,
    signatoryName:        company.signatoryName,
    signatoryDesignation: company.signatoryDesignation,
    signatureUrl:         company.signatureUrl,
    signatureMode:        company.signatureMode,
  };
  const templateSnapshot = {
    introParagraph:   template.introParagraph || "",
    closingParagraph: template.closingParagraph || "",
    footerNote:       template.footerNote || "",
    signatureLayout:  template.signatureLayout || "side-by-side",
    acceptanceDays:   template.acceptanceDays || company.acceptanceDays || 7,
  };

  const offer = await Offer.create({
    ...body,
    jobId,
    terms: body.terms || terms,
    companySnapshot,
    templateSnapshot,
    createdBy: req.user._id,
  });

  // update candidate status
  if (offer.candidateId) {
    await Candidate.findByIdAndUpdate(offer.candidateId, { status: "offered", designation: offer.designation });
  }

  await log({ actor: req.user, action: "offer.created", entityType: "offer", entityId: offer._id,
    summary: `Created offer ${offer.jobId} for ${offer.candidateName}`, req });

  return created(res, offer);
};

// ── UPDATE (draft only) ───────────────────────────────────
exports.update = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return notFound(res);
  if (offer.status === "issued") return fail(res, "Issued offers cannot be edited. Use Revise instead.", 409);
  Object.assign(offer, req.body);
  await offer.save();
  await log({ actor: req.user, action: "offer.updated", entityType: "offer", entityId: offer._id,
    summary: `Updated offer ${offer.jobId}`, req });
  return ok(res, offer);
};

// ── STATUS TRANSITION ─────────────────────────────────────
exports.transition = async (req, res, next) => {
  const { id } = req.params;
  const targetStatus = req.targetStatus;
  const offer = await Offer.findById(id);
  if (!offer) return notFound(res);
  if (!offer.canTransitionTo(targetStatus))
    return conflict(res, `Cannot transition from '${offer.status}' to '${targetStatus}'`);
  offer.status = targetStatus;
  if (targetStatus === "issued") offer.issuedDate = new Date();
  await offer.save();
  await log({ actor: req.user, action: `offer.status.${targetStatus}`, entityType: "offer", entityId: offer._id,
    summary: `Offer ${offer.jobId} → ${targetStatus}`, req });
  return ok(res, offer);
};

// ── ISSUE ─────────────────────────────────────────────────
exports.issue = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return notFound(res);

  if (!offer.canTransitionTo("issued"))
    return conflict(res, `Cannot issue offer in '${offer.status}' state`);

  // Refresh snapshots at issue time
  const company  = await CompanySettings.getSingleton();
  const template = await DocumentTemplate.findOne({ isActive: true }).lean() || {};
  offer.companySnapshot = {
    name: company.companyName, address: company.address,
    email: company.email, phone: company.phone, website: company.website,
    logoUrl: company.logoUrl, signatoryName: company.signatoryName,
    signatoryDesignation: company.signatoryDesignation,
    signatureUrl: company.signatureUrl, signatureMode: company.signatureMode,
  };
  offer.templateSnapshot = {
    introParagraph: template.introParagraph || "",
    closingParagraph: template.closingParagraph || "",
    footerNote: template.footerNote || "",
    signatureLayout: template.signatureLayout || "side-by-side",
    acceptanceDays: template.acceptanceDays || company.acceptanceDays || 7,
  };

  const missing = validateIssue(offer);
  if (missing.length) return fail(res, `Missing required fields: ${missing.join(", ")}`, 422, "INCOMPLETE_OFFER", missing);

  offer.status     = "issued";
  offer.issuedDate = new Date();
  await offer.save();

  if (offer.candidateId) await Candidate.findByIdAndUpdate(offer.candidateId, { status: "hired" });

  await log({ actor: req.user, action: "offer.issued", entityType: "offer", entityId: offer._id,
    summary: `Issued offer ${offer.jobId}`, req });

  return ok(res, offer, "Offer issued");
};

// ── REVISE ────────────────────────────────────────────────
exports.revise = async (req, res) => {
  const original = await Offer.findById(req.params.id).lean();
  if (!original) return notFound(res);
  if (original.status !== "issued") return fail(res, "Only issued offers can be revised", 409);

  const jobId = await allocateJobId(original.roleCode);
  const { _id, createdAt, updatedAt, __v, pdfUrl, pdfGeneratedAt, issuedDate, ...clone } = original;

  const revision = await Offer.create({
    ...clone,
    jobId,
    status:          "draft",
    documentVersion: original.documentVersion + 1,
    versionOf:       original._id,
    createdBy:       req.user._id,
  });

  await log({ actor: req.user, action: "offer.revised", entityType: "offer", entityId: revision._id,
    summary: `Revised ${original.jobId} → ${revision.jobId}`, req });
  return created(res, revision, "Revision created");
};

// ── PDF GENERATE ──────────────────────────────────────────
exports.generatePdf = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return notFound(res);
  const { url } = await generatePdf(offer);
  offer.pdfUrl = url;
  offer.pdfGeneratedAt = new Date();
  if (offer.status === "draft") offer.status = "generated";
  await offer.save();
  await log({ actor: req.user, action: "offer.pdf_generated", entityType: "offer", entityId: offer._id,
    summary: `PDF generated for ${offer.jobId}`, req });
  return ok(res, { pdfUrl: url });
};

// ── PDF STREAM ────────────────────────────────────────────
exports.getPdf = async (req, res) => {
  const offer = await Offer.findById(req.params.id).lean();
  if (!offer) return notFound(res);
  if (!offer.pdfUrl) return fail(res, "PDF not yet generated", 404);
  return ok(res, { pdfUrl: offer.pdfUrl });
};

// ── LETTER HTML PREVIEW ───────────────────────────────────
exports.getLetterHtml = async (req, res) => {
  const offer = await Offer.findById(req.params.id).lean();
  if (!offer) return notFound(res);
  const html = await renderOfferHtml(offer);
  res.setHeader("Content-Type", "text/html");
  return res.send(html);
};

// ── VALIDATE ─────────────────────────────────────────────
exports.validate = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return notFound(res);
  const missing = validateIssue(offer);
  return ok(res, { ready: missing.length === 0, missing });
};

// ── DUPLICATE ─────────────────────────────────────────────
exports.duplicate = async (req, res) => {
  const src = await Offer.findById(req.params.id).lean();
  if (!src) return notFound(res);
  const jobId = await allocateJobId(src.roleCode);
  const { _id, createdAt, updatedAt, __v, pdfUrl, pdfGeneratedAt, issuedDate, ...clone } = src;
  const dup = await Offer.create({ ...clone, jobId, status: "draft", versionOf: src._id, createdBy: req.user._id });
  return created(res, dup, "Offer duplicated");
};
