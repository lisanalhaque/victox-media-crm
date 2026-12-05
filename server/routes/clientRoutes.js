const express = require('express');
const {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  convertLeadToClient,
} = require('../controllers/clientController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idParam, clientRules, convertLeadRules } = require('../utils/validators');

const router = express.Router();

router.use(protect);

// Executives can read clients; only admins can change them
router.get('/', getClients);
router.get('/:id', idParam, validate, getClient);

router.post('/', authorize('admin'), clientRules, validate, createClient);
router.post('/convert/:leadId', authorize('admin'), convertLeadRules, validate, convertLeadToClient);
router.put('/:id', authorize('admin'), idParam, clientRules, validate, updateClient);
router.delete('/:id', authorize('admin'), idParam, validate, deleteClient);

module.exports = router;
