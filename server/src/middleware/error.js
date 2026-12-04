function errorHandler(err, _req, res, _next) {
  console.error(err);
  const status = err.statusCode || err.status || 500;
  const message = err.message || "Internal server error";
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message, details: err.errors } });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({ success: false, error: { code: "DUPLICATE_KEY", message: `${field} already exists`, details: err.keyValue } });
  }
  res.status(status).json({ success: false, error: { code: "SERVER_ERROR", message } });
}

module.exports = { errorHandler };
