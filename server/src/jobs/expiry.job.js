const Offer       = require("../models/Offer");
const { log }     = require("../utils/audit");

async function runExpiryJob() {
  const today = new Date();
  const toExpire = await Offer.find({ status: "issued" }).lean();

  let count = 0;
  for (const offer of toExpire) {
    const acceptanceDays = offer.templateSnapshot?.acceptanceDays ?? 7;
    const deadline = new Date(offer.joiningDate);
    deadline.setDate(deadline.getDate() + acceptanceDays);
    if (deadline < today) {
      await Offer.findByIdAndUpdate(offer._id, { status: "expired" });
      await log({
        action:     "offer.status.expired",
        entityType: "offer",
        entityId:   offer._id,
        summary:    `Offer ${offer.jobId} auto-expired`,
      });
      count++;
    }
  }
  console.log(`[expiry-job] Expired ${count} offer(s)`);
  return count;
}

module.exports = { runExpiryJob };
