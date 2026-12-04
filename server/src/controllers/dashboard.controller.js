const Offer     = require("../models/Offer");
const Candidate = require("../models/Candidate");
const Designation = require("../models/Designation");
const HRPolicy  = require("../models/HRPolicy");
const AuditLog  = require("../models/AuditLog");
const { ok } = require("../utils/response");
const { startOfDay, subDays, startOfMonth, endOfMonth, addDays } = require("date-fns");

function getRange(range) {
  const now = new Date();
  if (range === "7d")  return subDays(now, 7);
  if (range === "30d") return subDays(now, 30);
  if (range === "90d") return subDays(now, 90);
  return null; // all
}

exports.summary = async (req, res) => {
  const { range = "30d" } = req.query;
  const from = getRange(range);
  const dateFilter = from ? { createdAt: { $gte: from } } : {};

  const [
    totalCandidates,
    totalOffers,
    issued,
    accepted,
    rejected,
    draft,
    expired,
    withdrawn,
    generated,
    designations,
    activePolicies,
  ] = await Promise.all([
    Candidate.countDocuments(dateFilter),
    Offer.countDocuments(dateFilter),
    Offer.countDocuments({ ...dateFilter, status: "issued" }),
    Offer.countDocuments({ ...dateFilter, status: "accepted" }),
    Offer.countDocuments({ ...dateFilter, status: "rejected" }),
    Offer.countDocuments({ ...dateFilter, status: "draft" }),
    Offer.countDocuments({ ...dateFilter, status: "expired" }),
    Offer.countDocuments({ ...dateFilter, status: "withdrawn" }),
    Offer.countDocuments({ ...dateFilter, status: "generated" }),
    Designation.countDocuments({ isActive: true }),
    HRPolicy.countDocuments({ isActive: true }),
  ]);

  // acceptance rate
  const total = issued + accepted + rejected;
  const acceptanceRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

  // onboarding this month
  const monthStart = startOfMonth(new Date());
  const monthEnd   = endOfMonth(new Date());
  const onboardingThisMonth = await Offer.countDocuments({
    status: { $in: ["issued", "accepted"] },
    joiningDate: { $gte: monthStart, $lte: monthEnd },
  });

  // expiring soon (issued, joiningDate within next 7 days)
  const expiringSoon = await Offer.countDocuments({
    status: "issued",
    joiningDate: { $lte: addDays(new Date(), 7) },
  });

  // employment type breakdown
  const [ftOffers, ptOffers, fixedOffers, perfOffers] = await Promise.all([
    Offer.countDocuments({ employmentType: "Full-Time" }),
    Offer.countDocuments({ employmentType: "Part-Time" }),
    Offer.countDocuments({ compensationModel: "Fixed Salary" }),
    Offer.countDocuments({ compensationModel: "Performance-Based" }),
  ]);

  return ok(res, {
    candidates:         totalCandidates,
    offers:             totalOffers,
    issued, accepted, rejected, draft, expired, withdrawn, generated,
    acceptanceRate,
    onboardingThisMonth,
    expiringSoon,
    designations,
    activePolicies,
    fullTime:  ftOffers,
    partTime:  ptOffers,
    fixedSalary: fixedOffers,
    performanceBased: perfOffers,
  });
};

exports.recentOffers = async (req, res) => {
  const offers = await Offer.find({})
    .sort({ createdAt: -1 }).limit(10)
    .select("jobId candidateName candidateEmail designation employmentType compensationModel offerDate joiningDate status createdAt")
    .lean();
  return ok(res, { items: offers });
};

exports.upcomingOnboarding = async (req, res) => {
  const today = startOfDay(new Date());
  const offers = await Offer.find({
    status: { $in: ["issued", "accepted"] },
    joiningDate: { $gte: today },
  }).sort({ joiningDate: 1 }).limit(20)
    .select("jobId candidateName designation employmentType joiningDate status")
    .lean();
  return ok(res, { items: offers });
};

exports.activities = async (req, res) => {
  const logs = await AuditLog.find({})
    .sort({ createdAt: -1 }).limit(20).lean();
  return ok(res, { items: logs });
};

exports.offerTrend = async (req, res) => {
  const { months = 6 } = req.query;
  const from = subDays(new Date(), Number(months) * 30);
  const pipeline = [
    { $match: { createdAt: { $gte: from } } },
    { $group: {
      _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" }, status: "$status" },
      count: { $sum: 1 },
    }},
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ];
  const data = await Offer.aggregate(pipeline);
  return ok(res, { items: data });
};
