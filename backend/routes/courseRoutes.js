const router = require('express').Router();
const c = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

const staff = [protect, authorize('instructor', 'admin')];

router.route('/').get(c.getCourses).post(...staff, c.createCourse);
router.get('/mine', ...staff, c.getMyTeaching);
router.route('/:id').get(optionalAuth, c.getCourse).put(...staff, c.updateCourse).delete(...staff, c.deleteCourse);
router.post('/:id/lessons', ...staff, c.addLesson);
router.delete('/:id/lessons/:lessonId', ...staff, c.deleteLesson);
router.get('/:id/students', ...staff, c.getCourseStudents);

module.exports = router;
