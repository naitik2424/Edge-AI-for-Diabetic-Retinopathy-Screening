import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const getHealth = async () => {
  const response = await api.get('/api/health');
  return response.data;
};

export const predictScreening = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/api/predict', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getHistory = async (params = {}) => {
  const response = await api.get('/api/history', { params });
  return response.data;
};

export const getScreeningById = async (id) => {
  const response = await api.get(`/api/history/${id}`);
  return response.data;
};

export const deleteScreeningById = async (id) => {
  const response = await api.delete(`/api/history/${id}`);
  return response.data;
};

export const getStatistics = async () => {
  const response = await api.get('/api/statistics');
  return response.data;
};

export const getModelInfo = async () => {
  const response = await api.get('/api/model-info');
  return response.data;
};

export const getImageUrl = (imageRef) => {
  if (!imageRef) return null;
  if (imageRef.startsWith('http://') || imageRef.startsWith('https://')) {
    return imageRef;
  }
  return `${API_BASE_URL}/uploads/${imageRef.replace(/^\/uploads\//, '')}`;
};

export default api;

