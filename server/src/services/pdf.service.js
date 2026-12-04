const fs      = require("fs");
const path    = require("path");
const { format } = require("date-fns");
const { saveBuffer } = require("./upload.service");
const { inrFormat }  = require("../utils/inrFormat");

const TEMPLATE_PATH = path.join(__dirname, "../templates/offer-letter.html");

function formatDate(d) {
  if (!d) return "";
  try { return format(new Date(d), "dd MMMM yyyy"); } catch { return String(d); }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderTemplate(template, data) {
  let html = template;

  // {{#if key}}...{{else}}...{{/if}}
  html = html.replace(/\{\{#if (\w+)\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/g,
    (_m, key, block, elseBlock = "") => data[key] ? block : elseBlock);

  // {{#each array}}...{{/each}} with {{this}}
  html = html.replace(/\{\{#each (\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g,
    (_m, key, block) => (Array.isArray(data[key]) ? data[key] : [])
      .map((item, i) => block
        .replace(/\{\{this\}\}/g, escapeHtml(typeof item === "object" ? JSON.stringify(item) : item))
        .replace(/\{\{(\w+)\}\}/g, (_m2, k) => escapeHtml(item?.[k] ?? ""))
        .replace(/\{\{@index\}\}/g, i + 1)
      ).join(""));

  // {{key}} simple
  html = html.replace(/\{\{([\w.]+)\}\}/g, (_m, key) => {
    const val = key.split(".").reduce((o, k) => o?.[k], data);
    return escapeHtml(val ?? "");
  });

  return html;
}

function buildLetterData(offer) {
  const c = offer.companySnapshot || {};
  const t = offer.templateSnapshot || {};
  const isFixed = offer.compensationModel === "Fixed Salary";

  return {
    jobId:            offer.jobId,
    documentVersion:  offer.documentVersion,
    offerDate:        formatDate(offer.offerDate),
    joiningDate:      formatDate(offer.joiningDate),
    generatedAt:      formatDate(new Date()),

    // candidate
    candidateName:    offer.candidateName,
    candidateEmail:   offer.candidateEmail,
    candidatePhone:   offer.candidatePhone,
    candidateAddress: offer.candidateAddress,
    candidateCity:    offer.candidateCity,
    candidateState:   offer.candidateState,
    candidatePincode: offer.candidatePincode,

    // employment
    designation:      offer.designation,
    department:       offer.department,
    employmentType:   offer.employmentType,
    workArrangement:  offer.workArrangement,
    workLocation:     offer.workLocation,
    reportingManager: offer.reportingManager,
    workingDays:      offer.workingDays,
    workingHours:     offer.workingHours,
    weeklyOff:        offer.weeklyOff,
    probationPeriod:  offer.probationPeriod,
    noticePeriod:     offer.noticePeriod,

    // compensation
    isFixed,
    monthlySalary:   isFixed ? inrFormat(offer.monthlySalary) : "",
    monthlyTarget:   isFixed ? (offer.monthlyTarget || 0) : "",
    commissionCompany: !isFixed ? (offer.commissionCompany || 0) : "",
    commissionSelf:    !isFixed ? (offer.commissionSelf    || 0) : "",
    commissionEligibility:     offer.commissionEligibility || "",
    commissionCalculation:     offer.commissionCalculation || "",
    commissionPayoutFrequency: offer.commissionPayoutFrequency || "",
    commissionPayoutConditions:offer.commissionPayoutConditions || "",

    // content
    responsibilities: offer.responsibilities || [],
    terms:            offer.terms || [],

    // company snapshot
    companyName:          c.name         || "SabariyaTech",
    logoUrl:              c.logoUrl       || "",
    "address.line1":      c.address?.line1 || "",
    "address.city":       c.address?.city  || "",
    "address.state":      c.address?.state || "",
    "address.pincode":    c.address?.pincode || "",
    email:                c.email         || "",
    phone:                c.phone         || "",
    website:              c.website       || "",
    signatoryName:        c.signatoryName || "",
    signatoryDesignation: c.signatoryDesignation || "",
    signatureUrl:         c.signatureUrl  || "",
    showSignatureImage:   c.signatureMode === "image" && !!c.signatureUrl,
    companyEmail:         c.email         || "",
    companyWebsite:       c.website       || "",

    // template snapshot
    introParagraph:   t.introParagraph   || "",
    closingParagraph: t.closingParagraph || "",
    acceptanceDays:   t.acceptanceDays   || 7,
    signatureLayout:  t.signatureLayout  === "stacked" ? "signature-stacked" : "",
  };
}

async function renderOfferHtml(offer) {
  const template = fs.readFileSync(TEMPLATE_PATH, "utf8");
  return renderTemplate(template, buildLetterData(offer));
}

async function generatePdf(offer) {
  let puppeteer;
  try { puppeteer = require("puppeteer"); } catch {
    throw new Error("Puppeteer not installed. Run: npm install puppeteer --workspace=server");
  }

  const html    = await renderOfferHtml(offer);
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });
    const filename = `SabariyaTech_Offer_${offer.candidateName.replace(/\s+/g, "_")}_${offer.jobId}.pdf`;
    const url = await saveBuffer(Buffer.from(pdfBuffer), filename, "offers");
    return { url, filename };
  } finally {
    await browser.close();
  }
}

module.exports = { renderOfferHtml, generatePdf };
