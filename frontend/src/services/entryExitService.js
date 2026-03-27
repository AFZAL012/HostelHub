import API from './api';

export const getEntryExitLogs = (params) => API.get('/entry-exit/', { params });
export const scanQR = (data) => API.post('/entry-exit/qr-scan', data);
