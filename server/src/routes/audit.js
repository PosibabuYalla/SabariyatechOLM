const router = require("express").Router();
const c = require("../controllers/audit.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/", requireAuth, requireRole("admin"), c.list);

module.exports = router;
