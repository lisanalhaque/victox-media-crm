const jwt = require('jsonwebtoken');

/** Signs a JWT holding only the user id; role is re-read from the DB on each request. */
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = generateToken;
