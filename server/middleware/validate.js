const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Runs after express-validator rules. If any rule failed we stop here
 * and return 400 with a { field: message } map the frontend can show.
 */
function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = {};
  result.array().forEach((err) => {
    // keep only the first message per field
    if (!errors[err.path]) errors[err.path] = err.msg;
  });
  next(new ApiError(400, 'Please fix the highlighted fields.', errors));
}

module.exports = validate;
