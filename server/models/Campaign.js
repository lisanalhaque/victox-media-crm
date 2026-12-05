const mongoose = require('mongoose');
const { PLATFORMS, CAMPAIGN_STATUSES } = require('../config/constants');

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    platform: { type: String, enum: PLATFORMS, required: true },
    budget: { type: Number, required: true, min: 0 },
    status: { type: String, enum: CAMPAIGN_STATUSES, default: 'Planned' },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    leadsGenerated: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

campaignSchema.index({ status: 1, platform: 1 });

module.exports = mongoose.model('Campaign', campaignSchema);
