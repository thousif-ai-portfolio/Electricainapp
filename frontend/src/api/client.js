import axios from 'axios';

// A single axios instance used by the whole app. Every request goes through here.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
});

// Where we keep the JWT in the browser so it survives page refreshes.
const TOKEN_KEY = 'ea_token';

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Request interceptor: attach the JWT to every outgoing request (if we have one).
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: if the token is rejected (401/403), wipe it so the app
// falls back to the logged-out state instead of getting stuck.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Only auto-logout if we actually had a token that got rejected.
      if (getToken()) clearToken();
    }
    return Promise.reject(error);
  }
);

// Pull a human-readable message out of a failed request for showing in the UI.
export function errorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data;
  if (typeof data === 'string' && data) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;
  return error?.message || fallback;
}

export default api;
