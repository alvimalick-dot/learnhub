const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const mongoose = require('mongoose');

// POST /api/enroll   body: { courseId }   (student)
exports.enroll = async (req, res) => {
  const { courseId } = req.body || {};
  if (!courseId) throw new AppError('courseId is required', 400);
  if (!mongoose.isValidObjectId(courseId)) throw new AppError('Invalid courseId', 400);

  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Course not found', 404);

  const exists = await Enrollment.findOne({ student: req.user._id, course: courseId });
  if (exists) throw new AppError('You are already enrolled in this course', 409);

  const enrollment = await Enrollment.create({ student: req.user._id, course: courseId });
  await enrollment.populate({ path: 'course', select: 'title category', populate: { path: 'instructor', select: 'name' } });
  res.status(201).json({ success: true, message: `Enrolled in "${course.title}"`, enrollment });
};

// GET /api/my-courses   (student)
exports.myCourses = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', select: 'title description category price level imageUrl lessons._id lessons.title', populate: { path: 'instructor', select: 'name' } })
    .sort({ createdAt: -1 });
  // ignore enrollments whose course was removed
  res.json({ success: true, enrollments: enrollments.filter((e) => e.course) });
};

// PUT /api/enroll/:id/progress   body: { lessonId }   (student) - toggles a lesson as completed
exports.updateProgress = async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) throw new AppError('Enrollment not found', 404);
  if (enrollment.student.toString() !== req.user._id.toString()) throw new AppError('This is not your enrollment', 403);

  const course = await Course.findById(enrollment.course);
  if (!course) throw new AppError('Course not found', 404);
  const { lessonId } = req.body || {};
  if (!lessonId || !course.lessons.id(lessonId)) throw new AppError('Lesson not found in this course', 404);

  const idx = enrollment.completedLessons.findIndex((l) => l.toString() === lessonId);
  if (idx === -1) enrollment.completedLessons.push(lessonId);
  else enrollment.completedLessons.splice(idx, 1);

  const total = course.lessons.length;
  enrollment.progress = total ? Math.round((enrollment.completedLessons.length / total) * 100) : 0;
  await enrollment.save();
  res.json({ success: true, enrollment });
};

// DELETE /api/enroll/:id   (student) - unenroll
exports.unenroll = async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) throw new AppError('Enrollment not found', 404);
  if (enrollment.student.toString() !== req.user._id.toString()) throw new AppError('This is not your enrollment', 403);
  await enrollment.deleteOne();
  res.json({ success: true, message: 'Unenrolled successfully' });
};
