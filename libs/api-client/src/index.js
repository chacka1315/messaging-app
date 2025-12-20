import ApiFetch from './apiFetch';

const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error('API URL is not defined!');
}

const api = new ApiFetch(API_URL);
export default api;
