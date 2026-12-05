/**
 * Client-side validation. Each validator returns { fieldName: 'message' }.
 * An empty object means the form is valid. The server re-checks everything,
 * this layer just gives instant feedback.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s-]{7,15}$/;

const isBlank = (value) => !String(value ?? '').trim();

export function validateEnquiry(values) {
  const errors = {};
  if (isBlank(values.name)) errors.name = 'Please enter your name.';
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (!PHONE_PATTERN.test(values.phone)) errors.phone = 'Please enter a valid phone number.';
  if (isBlank(values.serviceInterested)) errors.serviceInterested = 'Please choose a service.';
  if (values.message.length > 1000) errors.message = 'Message must be under 1000 characters.';
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (isBlank(values.password)) errors.password = 'Please enter your password.';
  return errors;
}

export function validateClient(values) {
  const errors = {};
  if (isBlank(values.companyName)) errors.companyName = 'Company name is required.';
  if (isBlank(values.contactPerson)) errors.contactPerson = 'Contact person is required.';
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (!PHONE_PATTERN.test(values.phone)) errors.phone = 'Please enter a valid phone number.';
  return errors;
}

export function validateConvertLead(values) {
  return isBlank(values.companyName) ? { companyName: 'Company name is required.' } : {};
}

export function validateCampaign(values) {
  const errors = {};
  if (isBlank(values.name)) errors.name = 'Campaign name is required.';
  if (isBlank(values.client)) errors.client = 'Please choose a client.';
  if (isBlank(values.platform)) errors.platform = 'Please choose a platform.';
  if (values.budget === '' || Number(values.budget) < 0) errors.budget = 'Budget must be 0 or more.';
  if (isBlank(values.startDate)) errors.startDate = 'Start date is required.';
  if (values.endDate && values.startDate && values.endDate < values.startDate) {
    errors.endDate = 'End date must be after the start date.';
  }
  if (Number(values.leadsGenerated) < 0) errors.leadsGenerated = 'Must be 0 or more.';
  return errors;
}

export function validateUser(values) {
  const errors = {};
  if (isBlank(values.name)) errors.name = 'Name is required.';
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Please enter a valid email address.';
  if (values.password.length < 6) errors.password = 'Password must be at least 6 characters.';
  return errors;
}
