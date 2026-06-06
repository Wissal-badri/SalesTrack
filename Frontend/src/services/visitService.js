import api from './api';

export const getVisits = async (params = {}) => {
  const response = await api.get('/visits', { params });
  return response.data;
};

export const getVisitById = async (id) => {
  const response = await api.get(`/visits/${id}`);
  return response.data;
};

export const createVisit = async (visitData) => {
  const response = await api.post('/visits', visitData);
  return response.data;
};

export const updateVisit = async (id, visitData) => {
  const response = await api.put(`/visits/${id}`, visitData);
  return response.data;
};

export const deleteVisit = async (id) => {
  const response = await api.delete(`/visits/${id}`);
  return response.data;
};

export default {
  getVisits,
  getVisitById,
  createVisit,
  updateVisit,
  deleteVisit
};
