import axios from 'axios';
import { getSession, clearSession } from '../auth/session';
const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' }, timeout: 15000 });
api.interceptors.request.use(config => {
  const session = getSession();
  if (session && !config.headers.Authorization) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  const session = getSession();
  if ([401, 403].includes(error.response?.status) && session && error.config?.headers?.Authorization === `Bearer ${session.token}`) clearSession();
  return Promise.reject(error);
});
export default api;
