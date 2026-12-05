const express = require('express');
const {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
} = require('../controllers/campaignController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idParam, campaignRules } = require('../utils/validators');

const router = express.Router();

router.use(protect);

// Read for everyone logged in, write for admins only
router.get('/', getCampaigns);
router.get('/:id', idParam, validate, getCampaign);

router.post('/', authorize('admin'), campaignRules, validate, createCampaign);
router.put('/:id', authorize('admin'), idParam, campaignRules, validate, updateCampaign);
router.delete('/:id', authorize('admin'), idParam, validate, deleteCampaign);

module.exports = router;
