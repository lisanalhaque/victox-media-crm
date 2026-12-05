const Campaign = require('../models/Campaign');
const Client = require('../models/Client');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getPagination, escapeRegex } = require('../utils/pagination');

const pickCampaignFields = (body) => ({
  name: body.name,
  client: body.client,
  platform: body.platform,
  budget: body.budget,
  status: body.status,
  startDate: body.startDate,
  endDate: body.endDate || null,
  leadsGenerated: body.leadsGenerated ?? 0,
});

// Make sure the campaign points at a real client
async function assertClientExists(clientId) {
  if (!(await Client.exists({ _id: clientId }))) {
    throw new ApiError(400, 'Selected client does not exist.', { client: 'Choose a valid client.' });
  }
}

// GET /api/campaigns?status=&platform=&client=&search=&page=&limit=
const getCampaigns = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { status, platform, client, search } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (platform) filter.platform = platform;
  if (client) filter.client = client;
  if (search) filter.name = new RegExp(escapeRegex(search.trim()), 'i');

  const [campaigns, total] = await Promise.all([
    Campaign.find(filter)
      .populate('client', 'companyName')
      .sort({ startDate: -1 })
      .skip(skip)
      .limit(limit),
    Campaign.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: campaigns,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

// GET /api/campaigns/:id
const getCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id).populate('client', 'companyName');
  if (!campaign) throw new ApiError(404, 'Campaign not found.');
  res.json({ success: true, data: campaign });
});

// POST /api/campaigns
const createCampaign = asyncHandler(async (req, res) => {
  await assertClientExists(req.body.client);
  const campaign = await Campaign.create(pickCampaignFields(req.body));
  await campaign.populate('client', 'companyName');
  res.status(201).json({ success: true, message: 'Campaign created.', data: campaign });
});

// PUT /api/campaigns/:id
const updateCampaign = asyncHandler(async (req, res) => {
  await assertClientExists(req.body.client);
  const campaign = await Campaign.findByIdAndUpdate(req.params.id, pickCampaignFields(req.body), {
    new: true,
    runValidators: true,
  }).populate('client', 'companyName');
  if (!campaign) throw new ApiError(404, 'Campaign not found.');
  res.json({ success: true, message: 'Campaign updated.', data: campaign });
});

// DELETE /api/campaigns/:id
const deleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findByIdAndDelete(req.params.id);
  if (!campaign) throw new ApiError(404, 'Campaign not found.');
  res.json({ success: true, message: 'Campaign deleted.' });
});

module.exports = { getCampaigns, getCampaign, createCampaign, updateCampaign, deleteCampaign };
