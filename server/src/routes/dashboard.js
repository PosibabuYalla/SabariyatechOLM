const router = require("express").Router();
const c = require("../controllers/dashboard.controller");
const { requireAuth } = require("../middleware/auth");

router.get("/summary",            requireAuth, c.summary);
router.get("/recent-offers",      requireAuth, c.recentOffers);
router.get("/upcoming-onboarding",requireAuth, c.upcomingOnboarding);
router.get("/activities",         requireAuth, c.activities);
router.get("/offer-trend",        requireAuth, c.offerTrend);

module.exports = router;
