const router = require("express").Router();
const c = require("../controllers/candidates.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/",       requireAuth, c.list);
router.get("/:id",    requireAuth, c.getOne);
router.post("/",      requireAuth, requireRole("admin", "hr"), c.create);
router.put("/:id",    requireAuth, requireRole("admin", "hr"), c.update);
router.delete("/:id", requireAuth, requireRole("admin"), c.remove);

module.exports = router;
