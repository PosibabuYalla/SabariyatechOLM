const ok = (res, data, message = "OK", status = 200) =>
  res.status(status).json({ success: true, data, message });

const created = (res, data, message = "Created") => ok(res, data, message, 201);

const fail = (res, message, status = 400, code = "BAD_REQUEST", details = null) =>
  res.status(status).json({ success: false, error: { code, message, details } });

const notFound = (res, message = "Not found") => fail(res, message, 404, "NOT_FOUND");

const forbidden = (res, message = "Forbidden") => fail(res, message, 403, "FORBIDDEN");

const unauthorized = (res, message = "Unauthorized") => fail(res, message, 401, "UNAUTHORIZED");

const conflict = (res, message, details = null) => fail(res, message, 409, "CONFLICT", details);

module.exports = { ok, created, fail, notFound, forbidden, unauthorized, conflict };
