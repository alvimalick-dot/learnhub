import axios from 'axios';

// One Axios instance for the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('learnhub_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected (expired / invalid), log the user out everywhere
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('learnhub_token')) {
      window.dispatchEvent(new Event('learnhub:logout'));
    }
    return Promise.reject(err);
  }
);

export default api;
