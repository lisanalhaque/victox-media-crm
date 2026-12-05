/**
 * Allowed values shared by models, validators and the seed script.
 * Keeping them in one place means a new status is added in one file only.
 */
const ROLES = ['admin', 'executive'];
const LEAD_STATUSES = ['New', 'Contacted', 'Converted', 'Lost'];
const SERVICES = ['SEO', 'Social Media Marketing', 'Google Ads', 'Branding', 'Web Design'];
const PLATFORMS = ['Google', 'Meta', 'Instagram', 'LinkedIn', 'SEO'];
const CAMPAIGN_STATUSES = ['Planned', 'Active', 'Paused', 'Completed'];

module.exports = { ROLES, LEAD_STATUSES, SERVICES, PLATFORMS, CAMPAIGN_STATUSES };
