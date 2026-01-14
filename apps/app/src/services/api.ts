import axios from 'axios';

// Replace with your actual API URL
const API_URL = 'http://10.0.2.2:3000/api/v1'; // For Android emulator

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/login', { email, password }),
  register: (data: any) => api.post('/register', data),
  getMe: () => api.get('/me'),
};

export const courseAPI = {
  getAll: () => api.get('/courses'),
  getById: (id: string) => api.get(`/courses/${id}`),
  create: (data: any) => api.post('/admin/course', data),
  update: (id: string, data: any) => api.put(`/admin/course/${id}`, data),
  publish: (id: string) => api.post(`/admin/course/${id}/publish`),
};

export const enrollmentAPI = {
  enroll: (courseId: string) => api.post('/enrollments', { courseId }),
  getMyCourses: () => api.get('/enrollments/my'),
};

export default api;
