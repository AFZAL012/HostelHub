import API from './api';

export const getComplaints = (params) => API.get('/complaints/', { params });
export const getComplaint = (id) => API.get(`/complaints/${id}`);
export const createComplaint = (data) => API.post('/complaints/', data);
export const updateComplaint = (id, data) => API.put(`/complaints/${id}`, data);
