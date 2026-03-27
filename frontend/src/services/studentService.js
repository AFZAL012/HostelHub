import API from './api';

export const getStudents = (params) => API.get('/students/', { params });
export const getStudent = (id) => API.get(`/students/${id}`);
export const createStudent = (data) => API.post('/students/', data);
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);
export const allocateRoom = (id, data) => API.post(`/students/${id}/allocate-room`, data);
export const getStudentQR = (id) => API.get(`/students/${id}/qr`, { responseType: 'blob' });
export const getRecommendations = (id) => API.get(`/students/${id}/recommendations`);
