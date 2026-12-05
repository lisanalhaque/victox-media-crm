const Lead = require('../models/Lead');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, escapeRegex } = require('../utils/pagination');
const { sendNewLeadEmail } = require('../utils/sendEmail');

const ASSIGNEE_FIELDS = 'name email role';

/**
 * Admins can see every lead; executives only their own.
 * Every read/update goes through this helper so the rule lives in one place.
 */
const scopeFilter = (user) => (user.role === 'admin' ? {} : { assignedTo: user._id });

async function findLeadForUser(id, user) {
  const lead = await Lead.findOne({ _id: id, ...scopeFilter(user) }).populate(
    'assignedTo',
    ASSIGNEE_FIELDS
  );
  if (!lead) throw new ApiError(404, 'Lead not found.');
  return lead;
}

// POST /api/leads  (public enquiry form)
const createLead = asyncHandler(async (req, res) => {
  const { name, email, phone, serviceInterested, message } = req.body;
  // Only whitelisted fields are saved, so a visitor cannot set status or assignedTo
  const lead = await Lead.create({ name, email, phone, serviceInterested, message });

  // Fire-and-forget: the visitor should not wait for the email to send
  User.findOne({ role: 'admin' })
    .then((admin) => sendNewLeadEmail(lead, admin?.email))
    .catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Thank you! Our team will contact you within 24 hours.',
    data: { id: lead._id },
  });
});

// GET /api/leads?search=&status=&page=&limit=
const getLeads = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { ...scopeFilter(req.user) };

  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  // Run the page query and the count in parallel
  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate('assignedTo', ASSIGNEE_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

// GET /api/leads/:id
const getLead = asyncHandler(async (req, res) => {
  const lead = await findLeadForUser(req.params.id, req.user);
  res.json({ success: true, data: lead });
});

// PATCH /api/leads/:id
const updateLead = asyncHandler(async (req, res) => {
  const lead = await findLeadForUser(req.params.id, req.user);
  const { status, notes, assignedTo } = req.body;

  if (status !== undefined) lead.status = status;
  if (notes !== undefined) lead.notes = notes;

  // Only an admin can (re)assign a lead
  if (assignedTo !== undefined) {
    if (req.user.role !== 'admin') throw new ApiError(403, 'Only an admin can assign leads.');

    if (assignedTo) {
      const executive = await User.findOne({ _id: assignedTo, role: 'executive' });
      if (!executive) throw new ApiError(400, 'Selected executive does not exist.');
    }
    lead.assignedTo = assignedTo || null;
  }

  await lead.save();
  await lead.populate('assignedTo', ASSIGNEE_FIELDS);
  res.json({ success: true, message: 'Lead updated.', data: lead });
});

// DELETE /api/leads/:id  (admin only, enforced in the route)
const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);
  if (!lead) throw new ApiError(404, 'Lead not found.');
  res.json({ success: true, message: 'Lead deleted.' });
});

module.exports = { createLead, getLeads, getLead, updateLead, deleteLead };
