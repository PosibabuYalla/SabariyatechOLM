const router = require("express").Router();
const c = require("../controllers/offers.controller");
const { requireAuth, requireRole } = require("../middleware/auth");

// middleware that sets targetStatus for transition handler
function setStatus(status) {
  return (req, _res, next) => { req.targetStatus = status; next(); };
}

router.get("/next-job-id",   requireAuth, c.nextJobId);
router.get("/",            requireAuth, c.list);
router.get("/:id",         requireAuth, c.getOne);
router.post("/",           requireAuth, requireRole("admin", "hr"), c.create);
router.put("/:id",         requireAuth, requireRole("admin", "hr"), c.update);

router.post("/:id/issue",    requireAuth, requireRole("admin", "hr"), c.issue);
router.post("/:id/revise",   requireAuth, requireRole("admin", "hr"), c.revise);
router.post("/:id/duplicate",requireAuth, requireRole("admin", "hr"), c.duplicate);
router.post("/:id/withdraw", requireAuth, requireRole("admin", "hr"), setStatus("withdrawn"), c.transition);
router.post("/:id/accept",   requireAuth, requireRole("admin", "hr"), setStatus("accepted"),  c.transition);
router.post("/:id/reject",   requireAuth, requireRole("admin", "hr"), setStatus("rejected"),  c.transition);

router.get("/:id/validate", requireAuth, c.validate);
router.post("/:id/pdf",   requireAuth, requireRole("admin", "hr"), c.generatePdf);
router.get("/:id/pdf",    requireAuth, c.getPdf);
router.get("/:id/letter", requireAuth, c.getLetterHtml);

module.exports = router;
