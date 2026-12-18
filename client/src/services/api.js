import axios from 'axios';
import { TOKEN_STORAGE_KEY } from '../utils/constants.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_STORAGE_KEY),
  set: (token) => localStorage.setItem(TOKEN_STORAGE_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_STORAGE_KEY),
};

// Attach the JWT to every outgoing request.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token has expired or been revoked, notify the AuthProvider so it can
// clear the session. Failures that belong to a form (login, register, or a
// wrong current password on the change-password form) are handled by that form
// instead, so they must not end the session.
const SELF_HANDLED_401_PATHS = ['/auth/login', '/auth/register', '/users/change-password'];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isFormHandledError = SELF_HANDLED_401_PATHS.some((path) => url.includes(path));

    if (error.response?.status === 401 && !isFormHandledError) {
      tokenStore.clear();
      window.dispatchEvent(new Event('taskflow:unauthorized'));
    }

    return Promise.reject(error);
  }
);

/**
 * Normalises Axios errors into a shape the UI can display directly.
 */
export function getApiError(error) {
  if (error?.response) {
    const { message, details } = error.response.data || {};
    const firstDetail = Array.isArray(details) && details.length > 0 ? details[0].message : null;

    return {
      message: firstDetail || message || 'Something went wrong. Please try again.',
      details: Array.isArray(details) ? details : null,
      status: error.response.status,
    };
  }

  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'The request timed out. Please check your connection and try again.',
      details: null,
      status: 0,
    };
  }

  return {
    message: 'Unable to reach the server. Make sure the TaskFlow API is running and try again.',
    details: null,
    status: 0,
  };
}

export default api;
