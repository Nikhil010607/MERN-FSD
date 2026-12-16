import axios from 'axios';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

const skipped401Paths = ['/auth/login', '/auth/register', '/auth/me'];
let onUnauthorized = () => {};

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    if (error.response?.status === 401 && !skipped401Paths.some((path) => requestUrl.includes(path))) {
      onUnauthorized('Your session has expired. Please log in again.');
    }
    return Promise.reject(error);
  },
);

const request = (promise) => promise.then((response) => response.data);

export const authApi = {
  register: (payload) => request(api.post('/auth/register', payload)),
  login: (payload) => request(api.post('/auth/login', payload)),
  logout: () => request(api.post('/auth/logout')),
  me: () => request(api.get('/auth/me')),
};
