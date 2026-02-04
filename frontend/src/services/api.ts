import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  isActive?: boolean;
  role?: string;
}

export interface Device {
  _id?: string;
  id?: string;
  name: string;
  type?: string;
  status: string;
  pins?: DevicePin[];
  description?: string;
}

export interface DevicePin {
  pinNumber: number;
  adcValue?: number;
  gpioValue?: number;
  mode: string;
}

export interface PinSnapshot {
  pinNumber: number;
  adcValue?: number;
  gpioValue?: number;
  mode?: string;
}

export interface PinHistoryEntry {
  pins: PinSnapshot[];
  timestamp: string | Date;
}

export const userApi = {
  getAll: () => api.get('/users').then((res) => res.data),
  getById: (id: string) => api.get(`/users/${id}`).then((res) => res.data),
  create: (data: Partial<User>) => api.post('/users', data).then((res) => res.data),
  update: (id: string, data: Partial<User>) => api.put(`/users/${id}`, data).then((res) => res.data),
  delete: (id: string) => api.delete(`/users/${id}`).then((res) => res.data),
  login: (email: string, password: string) => api.post('/auth/login', { email, password }).then((res) => res.data),
  register: (data: Partial<User> & { password: string }) => api.post('/auth/register', data).then((res) => res.data),
};

export const deviceApi = {
  getAll: () => api.get('/devices').then((res) => res.data),
  getById: (id: string) => api.get(`/devices/${id}`).then((res) => res.data),
  create: (data: Partial<Device>) => api.post('/devices', data).then((res) => res.data),
  update: (id: string, data: Partial<Device>) => api.put(`/devices/${id}`, data).then((res) => res.data),
  delete: (id: string) => api.delete(`/devices/${id}`).then((res) => res.data),
  getAllPins: (id: string) => api.get(`/devices/${id}/pins`).then((res) => res.data),
  getPin: (id: string, pinNumber: number) => api.get(`/devices/${id}/pins/${pinNumber}`).then((res) => res.data),
  updatePin: (id: string, pinData: Partial<DevicePin> & { pinNumber: number }) =>
    api.put(`/devices/${id}/pins`, pinData).then((res) => res.data),
  getAllPinsHistory: (id: string, limit?: number) =>
    api.get(`/devices/${id}/pins/history`, { params: limit ? { limit } : {} }).then((res) => res.data),
  getPinHistory: (id: string, pinNumber: number, limit?: number) =>
    api.get(`/devices/${id}/pins/${pinNumber}/history`, { params: limit ? { limit } : {} }).then((res) => res.data),
};

export const scriptApi = {
  updateDevicePins: (deviceId: string, pins: Array<Partial<DevicePin> & { pinNumber: number }>) =>
    api.post('/script/update-device-pins', { deviceId, pins }).then((res) => res.data),
  bulkUpdateDevices: (devices: Array<{ id: string; name?: string; status?: string; type?: string }>) =>
    api.post('/script/bulk-update-devices', { devices }).then((res) => res.data),
};

export default api;

