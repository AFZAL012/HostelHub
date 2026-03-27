import API from './api';

export const getLeaves = (params) => API.get('/leave/', { params });
export const getLeave = (id) => API.get(`/leave/${id}`);
export const applyLeave = (data) => API.post('/leave/', data);
export const reviewLeave = (id, data) => API.put(`/leave/${id}/review`, data);
export const cancelLeave = (id) => API.delete(`/leave/${id}`);
