const { validationResult } = require('express-validator');

/** Runs after express-validator rules and returns 400 with the list of invalid fields. */
function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }
  return res.status(400).json({
    message: 'Données invalides',
    errors: result.array().map((e) => ({ field: e.path, message: e.msg })),
  });
}

module.exports = validate;
