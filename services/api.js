// Deliberately backend-free adapter. Pages retain their axios-like interface
// (response.data.success), but every request is handled locally by mockApi.
import { mockRequest } from './mockApi';

function parsePath(path) {
  const url = new URL(path, window.location.origin);
  return `${url.pathname.replace(/^\/api/, '') || '/'}${url.search}`;
}
function request(method, path, data) {
  return mockRequest(method.toUpperCase(), parsePath(path), data).then(result => ({
    data: result.data, status: 200, statusText: 'OK (local demo)', headers: {}, config: { method, url: path },
  }));
}
const api = {
  // Axios-compatible shape used by the auth context; demo requests do not need it.
  defaults: { headers: { common: {} } },
  get: (path, config = {}) => request('get', config.params ? `${path}${path.includes('?') ? '&' : '?'}${new URLSearchParams(config.params)}` : path),
  post: (path, data = {}) => request('post', path, data),
  put: (path, data = {}) => request('put', path, data),
  patch: (path, data = {}) => request('patch', path, data),
  delete: (path, config = {}) => request('delete', path, config.data || {}),
};
export function isOffline() { return true; }
export default api;
