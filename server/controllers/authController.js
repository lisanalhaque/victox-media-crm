const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  // Same message for "no user" and "wrong password" so attackers can't probe emails
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  res.json({
    success: true,
    data: { token: generateToken(user._id), user: user.toJSON() },
  });
});

const getMe = (req, res) => {
  res.json({ success: true, data: req.user });
};

module.exports = { login, getMe };
