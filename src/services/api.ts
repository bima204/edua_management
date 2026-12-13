import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('edua_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const activeBranch = localStorage.getItem('edua_active_branch');
  if (activeBranch) {
    config.headers['X-Cabang-Id'] = activeBranch;
  }
  return config;
});
