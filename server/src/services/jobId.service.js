const JobSequence = require("../models/JobSequence");

const MAX_RETRY = 5;

async function allocateJobId(roleCode) {
  const code = roleCode.toUpperCase();
  for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
    try {
      const seq = await JobSequence.findOneAndUpdate(
        { roleCode: code },
        { $inc: { lastNumber: 1 } },
        { upsert: true, returnDocument: "after", new: true }
      );
      const padded = String(seq.lastNumber).padStart(4, "0");
      return `SABA-${code}-${padded}`;
    } catch (err) {
      if (err.code === 11000 && attempt < MAX_RETRY - 1) continue;
      throw err;
    }
  }
  throw new Error(`Failed to allocate Job ID for ${code} after ${MAX_RETRY} attempts`);
}

async function peekNextJobId(roleCode) {
  const code = roleCode.toUpperCase();
  const seq = await JobSequence.findOne({ roleCode: code }).lean();
  const next = (seq?.lastNumber || 0) + 1;
  return `SABA-${code}-${String(next).padStart(4, "0")}`;
}

module.exports = { allocateJobId, peekNextJobId };
