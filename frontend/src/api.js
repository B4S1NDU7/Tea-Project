import axios from 'axios';

export const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: apiBaseUrl,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('verdant-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function messageFrom(error) {
  return error.response?.data?.message || 'Could not reach the tea shop. Check your connection and try again.';
}

export function assetUrl(path) {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith('data:')) return path || '';
  const apiOrigin = new URL(apiBaseUrl, window.location.origin).origin;
  return new URL(path, apiOrigin).toString();
}

export default api;
