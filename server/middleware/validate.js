const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = {};
  result.array().forEach((err) => {
    if (!errors[err.path]) errors[err.path] = err.msg;
  });
  next(new ApiError(400, 'Please fix the highlighted fields.', errors));
}

module.exports = validate;
