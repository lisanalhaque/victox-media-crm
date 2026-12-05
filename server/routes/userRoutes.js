const express = require('express');
const { getUsers, createUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createUserRules } = require('../utils/validators');

const router = express.Router();

// The whole users area is admin-only
router.use(protect, authorize('admin'));

router.get('/', getUsers);
router.post('/', createUserRules, validate, createUser);

module.exports = router;
