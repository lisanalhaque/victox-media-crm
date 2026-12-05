const { body, param } = require('express-validator');
const {
  ROLES,
  LEAD_STATUSES,
  SERVICES,
  PLATFORMS,
  CAMPAIGN_STATUSES,
} = require('../config/constants');

/**
 * All request validation rules in one place.
 * Each export is an array used in a route before the validate middleware.
 */

const phoneRule = (field) =>
  body(field)
    .trim()
    .matches(/^[+]?[\d\s-]{7,15}$/)
    .withMessage('Enter a valid phone number (7-15 digits).');

const idParam = [param('id').isMongoId().withMessage('Invalid id.')];

const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email.').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const createUserRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  body('email').trim().isEmail().withMessage('Enter a valid email.').toLowerCase(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('role').optional().isIn(ROLES).withMessage('Invalid role.'),
];

// Public enquiry form
const createLeadRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  body('email').trim().isEmail().withMessage('Enter a valid email.').toLowerCase(),
  phoneRule('phone'),
  body('serviceInterested').isIn(SERVICES).withMessage('Choose a service.'),
  body('message').optional().trim().isLength({ max: 1000 }).withMessage('Message is too long.'),
];

// Admin/executive updates. Every field is optional; only sent fields change.
const updateLeadRules = [
  ...idParam,
  body('status').optional().isIn(LEAD_STATUSES).withMessage('Invalid status.'),
  body('notes').optional().trim().isLength({ max: 2000 }).withMessage('Notes are too long.'),
  body('assignedTo')
    .optional({ values: 'null' })
    .custom((value) => value === '' || /^[a-f\d]{24}$/i.test(value))
    .withMessage('Invalid executive.'),
];

const clientRules = [
  body('companyName').trim().notEmpty().withMessage('Company name is required.'),
  body('contactPerson').trim().notEmpty().withMessage('Contact person is required.'),
  body('email').trim().isEmail().withMessage('Enter a valid email.').toLowerCase(),
  phoneRule('phone'),
  body('industry').optional().trim().isLength({ max: 60 }),
];

const convertLeadRules = [
  param('leadId').isMongoId().withMessage('Invalid lead id.'),
  body('companyName').trim().notEmpty().withMessage('Company name is required.'),
  body('industry').optional().trim().isLength({ max: 60 }),
];

const campaignRules = [
  body('name').trim().notEmpty().withMessage('Campaign name is required.'),
  body('client').isMongoId().withMessage('Choose a client.'),
  body('platform').isIn(PLATFORMS).withMessage('Choose a platform.'),
  body('budget').isFloat({ min: 0 }).withMessage('Budget must be 0 or more.').toFloat(),
  body('status').optional().isIn(CAMPAIGN_STATUSES).withMessage('Invalid status.'),
  body('startDate').isISO8601().withMessage('Start date is required.').toDate(),
  body('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Invalid end date.')
    .toDate()
    .custom((endDate, { req }) => !req.body.startDate || endDate >= new Date(req.body.startDate))
    .withMessage('End date must be after the start date.'),
  body('leadsGenerated').optional().isInt({ min: 0 }).withMessage('Must be 0 or more.').toInt(),
];

module.exports = {
  idParam,
  loginRules,
  createUserRules,
  createLeadRules,
  updateLeadRules,
  clientRules,
  convertLeadRules,
  campaignRules,
};
