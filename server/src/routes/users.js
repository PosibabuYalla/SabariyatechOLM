const router = require("express").Router();
const c = require("../controllers/users.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/",                requireAuth, requireRole("admin"), c.list);
router.get("/:id",             requireAuth, requireRole("admin"), c.getOne);
router.put("/:id",             requireAuth, requireRole("admin"), c.update);
router.patch("/:id/deactivate",requireAuth, requireRole("admin"), c.deactivate);

module.exports = router;
