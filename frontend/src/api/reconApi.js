import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Use the same key your AuthContext uses to store the token
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const reconApi = {
  getSummary: (params) => http.get('/reconciliation/summary', { params }),
  clear: () => http.delete('/reconciliation/data'),
  upload: (formData) => http.post('/reconciliation/upload', formData),
};