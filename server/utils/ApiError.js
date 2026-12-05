/**
 * An Error that carries an HTTP status code.
 * Controllers throw it and the central errorHandler turns it into JSON.
 */
class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // optional field-level details (validation)
  }
}

module.exports = ApiError;
