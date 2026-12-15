import axios from 'axios';
import { API_URL } from '../config';
import { getToken } from '../storage/tokenStorage';

let onUnauthorized = null;
/** AuthContext registers a callback so an expired token logs the user out. */
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

const client = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: {
    Accept: 'application/json', // forces Laravel to answer with JSON (422 instead of redirect)
    'Content-Type': 'application/json',
  },
});

// Attach "Authorization: Bearer <token>" to every request
client.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 => token expired / revoked
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export default client;
