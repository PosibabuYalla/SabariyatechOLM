const router = require("express").Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const { ok, fail } = require("../utils/response");
const seed = require("../seed/seed");

router.post("/seed", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const result = await seed.run();
    return ok(res, result, "Seed completed");
  } catch (err) {
    return fail(res, err.message, 500);
  }
});

module.exports = router;
