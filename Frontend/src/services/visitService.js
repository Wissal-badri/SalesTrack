import api from './api';

export const getVisits = async (params = {}) => {
  const response = await api.get('/visits', { params });
  return response.data;
};

export const getVisitById = async (id) => {
  const response = await api.get(`/visits/${id}`);
  return response.data;
};

/**
 * createVisit — sends multipart/form-data with optional photo file.
 * visitData: { clientId, date, purpose, comment, status, nonOrderReason }
 * photoFile: File object from input[type=file]
 */
export const createVisit = async (visitData, photoFile) => {
  const formData = new FormData();
  Object.entries(visitData).forEach(([key, val]) => {
    if (val !== null && val !== undefined) {
      formData.append(key, val);
    }
  });
  if (photoFile) {
    formData.append('photo', photoFile);
  }

  const response = await api.post('/visits', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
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
