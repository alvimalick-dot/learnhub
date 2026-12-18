const router = require('express').Router();
const e = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

const student = [protect, authorize('student')];

router.post('/enroll', ...student, e.enroll);
router.get('/my-courses', ...student, e.myCourses);
router.put('/enroll/:id/progress', ...student, e.updateProgress);
router.delete('/enroll/:id', ...student, e.unenroll);

module.exports = router;
