const router = require("express").Router();
const c = require("../controllers/policies.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/categories", requireAuth, c.categories);
router.get("/resolve",    requireAuth, c.resolve);
router.get("/",           requireAuth, c.list);
router.get("/:id",        requireAuth, c.getOne);
router.post("/",          requireAuth, requireRole("admin", "hr"), c.create);
router.put("/:id",        requireAuth, requireRole("admin", "hr"), c.update);
router.delete("/:id",     requireAuth, requireRole("admin"), c.remove);

module.exports = router;
