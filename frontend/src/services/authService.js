import API from './api';

export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const getMe = () => API.get('/auth/me');
export const refreshToken = () => API.post('/auth/refresh');
export const changePassword = (data) => API.put('/auth/change-password', data);
export const updateProfile = (data) => API.put('/auth/profile', data);
