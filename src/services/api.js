/**
 * src/services/api.js
 * Axios instance with interceptors for auth token injection and error handling.
 */

import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: inject JWT ──────────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: handle 401 ─────────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    const message = error.response?.data?.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// ── API helpers ───────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)          => api.post('/auth/register', data),
  login:    (data)          => api.post('/auth/login', data),
  getMe:    ()              => api.get('/auth/me'),
  logout:   ()              => api.post('/auth/logout'),
  forgotPassword: (email)   => api.post('/auth/forgot-password', { email }),
  resetPassword:  (data)    => api.post('/auth/reset-password', data),
};

export const appointmentAPI = {
  book:     (data)          => api.post('/appointments', data),
  getMine:  ()              => api.get('/appointments/me'),
  getAll:   (params)        => api.get('/appointments', { params }),
  updateStatus: (id, data)  => api.patch(`/appointments/${id}/status`, data),
  addDiagnosis: (id, data)  => api.post(`/appointments/${id}/diagnosis`, data),
};

export const patientAPI = {
  createProfile: (data)     => api.post('/patients/profile', data),
  getProfile:    ()         => api.get('/patients/profile'),
  updateProfile: (data)     => api.patch('/patients/profile', data),
  getAll:        (params)   => api.get('/patients', { params }),
};

export const doctorAPI = {
  getAll:       (params)    => api.get('/doctors', { params }),
  getById:      (id)        => api.get(`/doctors/${id}`),
  updateAvailability: (id, data) => api.patch(`/doctors/${id}/availability`, data),
};

export const billingAPI = {
  create:          (data)   => api.post('/billing', data),
  getById:         (id)     => api.get(`/billing/${id}`),
};

export const paymentAPI = {
  createOrder:     (data)   => api.post('/payments/create-order', data),
  verify:          (data)   => api.post('/payments/verify', data),
};

export const aiAPI = {
  analyseSymptoms: (symptoms) => api.post('/ai/symptoms', { symptoms }),
  chat:            (message, history) => api.post('/ai/chat', { message, history }),
  analyseReport:   (reportId, fileUrl) => api.post('/ai/analyse-report', { reportId, fileUrl }),
  checkDrugs:      (drugs) => api.post('/ai/drug-interaction', { drugs }),
};

export const reportAPI = {
  upload:  (formData) => api.post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMine: ()         => api.get('/reports/my'),
};

export const queueAPI = {
  getStatus: (doctorId, date) => api.get('/queue/status', { params: { doctorId, date } }),
  getDoctorQueue: (date)      => api.get('/queue/my-queue', { params: { date } }),
  callNextPatient: (id)       => api.post(`/queue/${id}/call-next`),
};


export const notificationAPI = {
  getAll:      (params) => api.get('/notifications', { params }),
  markRead:    (id)     => api.patch(`/notifications/${id}/read`),
  markAllRead: ()       => api.patch('/notifications/read-all'),
};

export const adminAPI = {
  getDashboard: ()         => api.get('/admin/dashboard'),
  getUsers:     (params)   => api.get('/admin/users', { params }),
  toggleStatus: (id)       => api.patch(`/admin/users/${id}/toggle-status`),
};

export default api;
