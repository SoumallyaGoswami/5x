import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Course APIs ─────────────────────────────────────────────────
export const createCourse = (data) => api.post('/api/courses', data);
export const getCourses = () => api.get('/api/courses');
export const getCourse = (id) => api.get(`/api/courses/${id}`);
export const updateCourse = (id, data) => api.put(`/api/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/api/courses/${id}`);

// ─── Topic (Syllabus) APIs ───────────────────────────────────────
export const createTopic = (data) => api.post('/api/topics', data);
export const getTopics = (courseId) => api.get(`/api/topics/${courseId}`);
export const updateTopic = (id, data) => api.put(`/api/topics/${id}`, data);
export const deleteTopic = (id) => api.delete(`/api/topics/${id}`);

// ─── Notes APIs ──────────────────────────────────────────────────
export const createNote = (data) => api.post('/api/notes', data);
export const getNotes = (topicId) => api.get(`/api/notes/${topicId}`);
export const updateNote = (id, data) => api.put(`/api/notes/${id}`, data);
export const deleteNote = (id) => api.delete(`/api/notes/${id}`);

// ─── Task APIs ───────────────────────────────────────────────────
export const createTask = (data) => api.post('/api/tasks', data);
export const getTasks = () => api.get('/api/tasks');
export const updateTask = (id, data) => api.put(`/api/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/api/tasks/${id}`);

// ─── Planner APIs ────────────────────────────────────────────────
export const createPlannerItem = (data) => api.post('/api/planner', data);
export const getPlanner = () => api.get('/api/planner');
export const deletePlannerItem = (id) => api.delete(`/api/planner/${id}`);

// ─── Attendance APIs ─────────────────────────────────────────────
export const createAttendance = (data) => api.post('/api/attendance', data);
export const getAttendance = (courseId) => api.get(`/api/attendance/${courseId}`);
export const updateAttendance = (id, data) => api.put(`/api/attendance/${id}`, data);

// ─── AI APIs ─────────────────────────────────────────────────────
export const generateStudyPlan = (data) => api.post('/api/ai/study-plan', data);
export const summarizeNotes = (data) => api.post('/api/ai/summarize-notes', data);
