const express = require('express');
const { login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginRules } = require('../utils/validators');

const router = express.Router();

router.post('/login', loginRules, validate, login);
router.get('/me', protect, getMe);

module.exports = router;
