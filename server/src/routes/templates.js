const router = require("express").Router();
const c = require("../controllers/templates.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.get("/active",  requireAuth, c.getActive);
router.get("/",        requireAuth, c.list);
router.get("/:id",     requireAuth, c.getOne);
router.post("/",       requireAuth, requireRole("admin"), c.create);
router.put("/:id",     requireAuth, requireRole("admin"), c.update);
router.post("/:id/activate", requireAuth, requireRole("admin"), c.activate);
router.delete("/:id",        requireAuth, requireRole("admin"), c.remove);

module.exports = router;
