import api from './api';

export const getCourses = (params = {}) => api.get('/courses', { params }).then((r) => r.data.courses);
export const getCourse = (id) => api.get(`/courses/${id}`).then((r) => r.data);
export const getMyTeaching = () => api.get('/courses/mine').then((r) => r.data.courses);
export const createCourse = (data) => api.post('/courses', data).then((r) => r.data.course);
export const updateCourse = (id, data) => api.put(`/courses/${id}`, data).then((r) => r.data.course);
export const deleteCourse = (id) => api.delete(`/courses/${id}`).then((r) => r.data);
export const addLesson = (id, data) => api.post(`/courses/${id}/lessons`, data).then((r) => r.data.course);
export const deleteLesson = (id, lessonId) => api.delete(`/courses/${id}/lessons/${lessonId}`).then((r) => r.data.course);
export const getCourseStudents = (id) => api.get(`/courses/${id}/students`).then((r) => r.data.enrollments);
