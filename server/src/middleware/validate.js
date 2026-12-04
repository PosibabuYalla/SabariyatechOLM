const { fail } = require("../utils/response");

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map(i => ({ path: i.path.join("."), message: i.message }));
      return fail(res, "Validation failed", 400, "VALIDATION_ERROR", details);
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validate };
