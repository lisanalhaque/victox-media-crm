function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong on the server.';
  let { errors } = err;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid id format.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `That ${field} is already in use.`;
    errors = { [field]: message };
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Please fix the highlighted fields.';
    errors = Object.fromEntries(Object.entries(err.errors).map(([key, val]) => [key, val.message]));
  }

  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message,
    ...(errors && { errors }),
  });
}

module.exports = { notFound, errorHandler };
