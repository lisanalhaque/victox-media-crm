const Client = require('../models/Client');
const Lead = require('../models/Lead');
const Campaign = require('../models/Campaign');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, escapeRegex } = require('../utils/pagination');

const pickClientFields = ({ companyName, contactPerson, email, phone, industry }) => ({
  companyName,
  contactPerson,
  email,
  phone,
  industry,
});

const getClients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ companyName: regex }, { contactPerson: regex }, { email: regex }, { industry: regex }];
  }

  const [clients, total] = await Promise.all([
    Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Client.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: clients,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const getClient = asyncHandler(async (req, res) => {
  const client = await Client.findById(req.params.id).populate('convertedFromLead', 'name email');
  if (!client) throw new ApiError(404, 'Client not found.');
  res.json({ success: true, data: client });
});

const createClient = asyncHandler(async (req, res) => {
  const client = await Client.create(pickClientFields(req.body));
  res.status(201).json({ success: true, message: 'Client created.', data: client });
});

const updateClient = asyncHandler(async (req, res) => {
  const client = await Client.findByIdAndUpdate(req.params.id, pickClientFields(req.body), {
    new: true,
    runValidators: true,
  });
  if (!client) throw new ApiError(404, 'Client not found.');
  res.json({ success: true, message: 'Client updated.', data: client });
});

const deleteClient = asyncHandler(async (req, res) => {
  // Protect data integrity: a client with campaigns cannot be removed silently
  const campaignCount = await Campaign.countDocuments({ client: req.params.id });
  if (campaignCount > 0) {
    throw new ApiError(
      409,
      `This client has ${campaignCount} campaign(s). Delete those campaigns first.`
    );
  }

  const client = await Client.findByIdAndDelete(req.params.id);
  if (!client) throw new ApiError(404, 'Client not found.');
  res.json({ success: true, message: 'Client deleted.' });
});

const convertLeadToClient = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.leadId);
  if (!lead) throw new ApiError(404, 'Lead not found.');

  const alreadyConverted = await Client.exists({ convertedFromLead: lead._id });
  if (alreadyConverted) throw new ApiError(409, 'This lead is already a client.');

  const client = await Client.create({
    companyName: req.body.companyName,
    industry: req.body.industry,
    contactPerson: lead.name,
    email: lead.email,
    phone: lead.phone,
    convertedFromLead: lead._id,
  });

  lead.status = 'Converted';
  await lead.save();

  res.status(201).json({ success: true, message: 'Lead converted to client.', data: client });
});

module.exports = {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  convertLeadToClient,
};
