const User = require('../models/User');
const Lead = require('../models/Lead');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users?role=executive
// Also returns how many leads each user holds (handy for assigning fairly).
const getUsers = asyncHandler(async (req, res) => {
  const filter = req.query.role ? { role: req.query.role } : {};
  const users = await User.find(filter).sort({ role: 1, name: 1 });

  const leadCounts = await Lead.aggregate([
    { $match: { assignedTo: { $ne: null } } },
    { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
  ]);
  const countById = Object.fromEntries(leadCounts.map((row) => [String(row._id), row.count]));

  const data = users.map((user) => ({
    ...user.toJSON(), // toJSON removes the password
    assignedLeads: countById[String(user._id)] || 0,
  }));

  res.json({ success: true, data });
});

// POST /api/users - admin creates a new executive
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'executive' } = req.body;

  const exists = await User.exists({ email });
  if (exists) throw new ApiError(409, 'A user with this email already exists.', { email: 'Email already in use.' });

  const user = await User.create({ name, email, password, role });
  res.status(201).json({ success: true, message: 'User created.', data: user });
});

module.exports = { getUsers, createUser };
