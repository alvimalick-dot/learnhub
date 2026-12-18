import api from './api';

export const enroll = (courseId) => api.post('/enroll', { courseId }).then((r) => r.data);
export const getMyCourses = () => api.get('/my-courses').then((r) => r.data.enrollments);
export const toggleLesson = (enrollmentId, lessonId) =>
  api.put(`/enroll/${enrollmentId}/progress`, { lessonId }).then((r) => r.data.enrollment);
export const unenroll = (enrollmentId) => api.delete(`/enroll/${enrollmentId}`).then((r) => r.data);
