const express = require('express');
const {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead,
} = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idParam, createLeadRules, updateLeadRules } = require('../utils/validators');

const router = express.Router();

// Public: the landing page enquiry form
router.post('/', createLeadRules, validate, createLead);

// Everything below needs a logged-in user
router.use(protect);

router.get('/', getLeads);
router.get('/:id', idParam, validate, getLead);
router.patch('/:id', updateLeadRules, validate, updateLead);
router.delete('/:id', authorize('admin'), idParam, validate, deleteLead);

module.exports = router;
