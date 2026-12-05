import axios from 'axios';
import { TOKEN_STORAGE_KEY } from '../constants';

/**
 * One Axios instance for the whole app.
 * - baseURL comes from VITE_API_URL so nothing is hardcoded
 * - the request interceptor attaches the JWT automatically
 * - the response interceptor unwraps `response.data` and handles expired sessions
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // A 401 while we hold a token means it expired: tell AuthContext to log out
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

// ---------- Endpoint helpers: pages call these, never raw URLs ----------

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  me: () => apiClient.get('/auth/me'),
};

export const leadApi = {
  createPublic: (enquiry) => apiClient.post('/leads', enquiry),
  list: (params) => apiClient.get('/leads', { params }),
  get: (id) => apiClient.get(`/leads/${id}`),
  update: (id, changes) => apiClient.patch(`/leads/${id}`, changes),
  remove: (id) => apiClient.delete(`/leads/${id}`),
};

export const clientApi = {
  list: (params) => apiClient.get('/clients', { params }),
  create: (client) => apiClient.post('/clients', client),
  update: (id, client) => apiClient.put(`/clients/${id}`, client),
  remove: (id) => apiClient.delete(`/clients/${id}`),
  convertLead: (leadId, details) => apiClient.post(`/clients/convert/${leadId}`, details),
};

export const campaignApi = {
  list: (params) => apiClient.get('/campaigns', { params }),
  create: (campaign) => apiClient.post('/campaigns', campaign),
  update: (id, campaign) => apiClient.put(`/campaigns/${id}`, campaign),
  remove: (id) => apiClient.delete(`/campaigns/${id}`),
};

export const userApi = {
  list: (params) => apiClient.get('/users', { params }),
  create: (user) => apiClient.post('/users', user),
};

export const dashboardApi = {
  stats: () => apiClient.get('/dashboard/stats'),
};
