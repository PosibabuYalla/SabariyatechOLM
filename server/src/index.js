require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const cookieParser = require("cookie-parser");
const pino = require("pino");
const cron = require("node-cron");

const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/error");
const { runExpiryJob } = require("./jobs/expiry.job");

// routes
const authRoutes       = require("./routes/auth");
const companyRoutes    = require("./routes/company");
const designationRoutes = require("./routes/designations");
const policyRoutes     = require("./routes/policies");
const candidateRoutes  = require("./routes/candidates");
const offerRoutes      = require("./routes/offers");
const templateRoutes   = require("./routes/templates");
const userRoutes       = require("./routes/users");
const auditRoutes      = require("./routes/audit");
const dashboardRoutes  = require("./routes/dashboard");
const adminRoutes      = require("./routes/admin");

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: process.env.NODE_ENV !== "production"
    ? { target: "pino-pretty", options: { colorize: true } }
    : undefined,
});

const app = express();

// ── Security middleware ───────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true }));
app.use(mongoSanitize());

// ── Body parsing ──────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Static uploads (dev) ──────────────────────────────────
if (process.env.STORAGE_PROVIDER === "local" || !process.env.STORAGE_PROVIDER) {
  app.use("/uploads", express.static(process.env.UPLOADS_DIR || "uploads"));
}

// ── Request logger ────────────────────────────────────────
app.use((req, _res, next) => {
  logger.info({ method: req.method, url: req.url }, "→ request");
  next();
});

// ── Routes ────────────────────────────────────────────────
app.use("/api/auth",            authRoutes);
app.use("/api/company-settings",companyRoutes);
app.use("/api/designations",    designationRoutes);
app.use("/api/policies",        policyRoutes);
app.use("/api/candidates",      candidateRoutes);
app.use("/api/offers",          offerRoutes);
app.use("/api/templates",       templateRoutes);
app.use("/api/users",           userRoutes);
app.use("/api/audit-logs",      auditRoutes);
app.use("/api/dashboard",       dashboardRoutes);
app.use("/api/admin",           adminRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// ── Error handler ─────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));

  // daily at midnight
  cron.schedule("0 0 * * *", () => {
    runExpiryJob().catch(err => logger.error(err, "expiry job failed"));
  });
}).catch(err => {
  logger.error(err, "DB connection failed");
  process.exit(1);
});

module.exports = app;
