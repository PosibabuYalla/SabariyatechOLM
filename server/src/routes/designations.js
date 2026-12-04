const router = require("express").Router();
const c = require("../controllers/designations.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/",           requireAuth, c.list);
router.get("/:id",        requireAuth, c.getOne);
router.post("/",          requireAuth, requireRole("admin", "hr"), c.create);
router.put("/:id",        requireAuth, requireRole("admin", "hr"), c.update);
router.patch("/:id/status", requireAuth, requireRole("admin"), c.toggleStatus);
router.delete("/:id",     requireAuth, requireRole("admin"), c.remove);

module.exports = router;
