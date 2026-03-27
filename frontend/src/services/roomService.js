import API from './api';

export const getRooms = (params) => API.get('/rooms/', { params });
export const getRoom = (id) => API.get(`/rooms/${id}`);
export const createRoom = (data) => API.post('/rooms/', data);
export const updateRoom = (id, data) => API.put(`/rooms/${id}`, data);
export const deleteRoom = (id) => API.delete(`/rooms/${id}`);
export const getRoomStats = () => API.get('/rooms/stats');
export const getBlocks = () => API.get('/rooms/blocks');
export const createBlock = (data) => API.post('/rooms/blocks', data);

export const createRoomRequest = (data) => API.post('/rooms/request', data);
export const getRoomRequests = (status) => API.get('/rooms/requests', { params: { status } });
export const updateRoomRequest = (id, data) => API.put(`/rooms/requests/${id}`, data);
