const router = require("express").Router();
const c = require("../controllers/auth.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

router.post("/login",           c.login);
router.post("/refresh",         c.refresh);
router.post("/logout",          c.logout);
router.get("/me",               requireAuth, c.me);
router.post("/register",        requireAuth, requireRole("admin"), c.register);
router.post("/change-password", requireAuth, c.changePassword);

module.exports = router;
