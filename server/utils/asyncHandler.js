/**
 * Wraps an async route handler so rejected promises go to next(err).
 * Without this, every controller would need its own try/catch.
 */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
