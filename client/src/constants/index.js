/**
 * Dropdown options and app-wide constants.
 * These mirror server/config/constants.js so both sides agree on valid values.
 */

export const TOKEN_STORAGE_KEY = 'victox_token';

export const ROLES = { ADMIN: 'admin', EXECUTIVE: 'executive' };

export const LEAD_STATUSES = ['New', 'Contacted', 'Converted', 'Lost'];

export const SERVICES = ['SEO', 'Social Media Marketing', 'Google Ads', 'Branding', 'Web Design'];

export const PLATFORMS = ['Google', 'Meta', 'Instagram', 'LinkedIn', 'SEO'];

export const CAMPAIGN_STATUSES = ['Planned', 'Active', 'Paused', 'Completed'];

export const PAGE_SIZE = 10;

export const SEARCH_DEBOUNCE_MS = 400;

// Recharts needs literal colours (it draws SVG attributes, not CSS classes)
export const CHART_COLORS = {
  navy: '#0b1b3f',
  accent: '#ff6b2c',
  grid: '#e2e7f0',
  status: {
    New: '#1d4ed8',
    Contacted: '#d58a00',
    Converted: '#0f9d63',
    Lost: '#9aa3b2',
  },
};

// Sidebar links. `roles` controls who sees each link.
export const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: 'dashboard', roles: ['admin', 'executive'] },
  { to: '/app/leads', label: 'Leads', icon: 'leads', roles: ['admin', 'executive'] },
  { to: '/app/clients', label: 'Clients', icon: 'clients', roles: ['admin', 'executive'] },
  { to: '/app/campaigns', label: 'Campaigns', icon: 'campaigns', roles: ['admin', 'executive'] },
  { to: '/app/users', label: 'Users', icon: 'users', roles: ['admin'] },
];

// Where each role lands after login
export const HOME_BY_ROLE = {
  admin: '/app/dashboard',
  executive: '/app/leads',
};
