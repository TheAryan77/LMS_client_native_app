import axios from 'axios';


const API_URL = 'http://10.0.2.2:3000/api/v1'; 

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
  getAdminCourses: () => api.get('/admin/courses'),
  create: (data: any) => api.post('/admin/course', data),
  getContent: (id: string) => api.get(`/courses/${id}/content`),
  update: (id: string, data: any) => api.put(`/admin/course/${id}`, data),
  publish: (id: string) => api.post(`/admin/course/${id}/publish`),
};

export const adminAPI = {
  getTeachers: () => api.get('/admin/teachers'),
  assignTeacherToCourse: (courseId: string, teacherId: string) =>
    api.post(`/admin/courses/${courseId}/assignments`, { teacherId }),
  getCourseAssignments: (courseId: string) => api.get(`/admin/courses/${courseId}/assignments`),
  getCourseSubjects: (courseId: string) => api.get(`/admin/courses/${courseId}/subjects`),
  createSubject: (courseId: string, data: { name: string; teacherId: string }) =>
    api.post(`/admin/courses/${courseId}/subjects`, data),
  assignTeacherToSubject: (subjectId: string, teacherId: string) =>
    api.put(`/admin/subjects/${subjectId}/assign-teacher`, { teacherId }),
};

export const teacherAPI = {
  getAssignedCourses: () => api.get('/teacher/courses/assigned'),
  getSubjects: () => api.get('/teacher/subjects'),
  createLecture: (subjectId: string, data: { title: string; videoKey: string }) =>
    api.post(`/teacher/subjects/${subjectId}/lectures`, data),
  createQuiz: (subjectId: string, data: { title: string }) =>
    api.post(`/teacher/subjects/${subjectId}/quizzes`, data),
  addQuizQuestions: (
    quizId: string,
    questions: { text: string; options: string[]; correctOption: number }[]
  ) => api.post(`/teacher/quizzes/${quizId}/questions`, { questions }),
};

export const enrollmentAPI = {
  enroll: (courseId: string) => api.post('/enrollments', { courseId }),
  getMyCourses: () => api.get('/enrollments/my'),
};

export const userAPI = {
  updateProfile: (data: { name?: string; avatarUrl?: string }) => api.put('/user/me', data),
  saveStudentProfile: (data: { school: string; class: string; board?: string | null }) =>
    api.post('/user/me/student-profile', data),
  saveTeacherProfile: (data: { experience?: string | null; bio?: string | null }) =>
    api.post('/user/me/teacher-profile', data),
};

export default api;
