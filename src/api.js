import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '/api';
const api = axios.create({ baseURL: API });

// Uploaded files live on the backend. In dev the Vite proxy serves them at /uploads;
// in production (API on another domain) we must point at that domain.
export const assetUrl = (p) => {
  if (!p) return '';
  if (/^https?:/i.test(p)) return p;
  const origin = /^https?:/i.test(API) ? API.replace(/\/api\/?$/, '') : '';
  return origin + p;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sr_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turns any axios error into a readable message
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';

export default api;
