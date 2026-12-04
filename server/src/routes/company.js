const router = require("express").Router();
const multer = require("multer");
const c = require("../controllers/company.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

const upload = multer({ dest: "uploads/tmp/" });

router.get("/",             requireAuth, c.get);
router.put("/",             requireAuth, requireRole("admin"), c.update);
router.post("/logo",        requireAuth, requireRole("admin"), upload.single("logo"),      c.uploadLogo);
router.post("/signature",   requireAuth, requireRole("admin"), upload.single("signature"), c.uploadSignature);

module.exports = router;
