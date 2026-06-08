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
export const createVisit = async (visitData, photoFiles) => {
  const formData = new FormData();
  Object.entries(visitData).forEach(([key, val]) => {
    if (val !== null && val !== undefined) {
      formData.append(key, val);
    }
  });
  if (photoFiles && photoFiles.length > 0) {
    photoFiles.forEach(file => {
      formData.append('photos', file);
    });
  }

  const response = await api.post('/visits', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const updateVisit = async (id, visitData, photoFiles) => {
  const formData = new FormData();
  Object.entries(visitData).forEach(([key, val]) => {
    if (val !== null && val !== undefined) {
      formData.append(key, val);
    }
  });
  if (photoFiles && photoFiles.length > 0) {
    photoFiles.forEach(file => {
      formData.append('photos', file);
    });
  }

  const response = await api.put(`/visits/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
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
