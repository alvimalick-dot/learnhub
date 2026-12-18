const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');

const EDITABLE = ['title', 'description', 'category', 'price', 'level', 'imageUrl'];
const pick = (obj = {}) => Object.fromEntries(EDITABLE.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

// Only the course's own instructor or an admin may change it
const assertCanManage = (course, user) => {
  if (user.role !== 'admin' && course.instructor._id.toString() !== user._id.toString()) {
    throw new AppError('You can only manage your own courses', 403);
  }
};

const findCourse = async (id) => {
  const course = await Course.findById(id).populate('instructor', 'name email');
  if (!course) throw new AppError('Course not found', 404);
  return course;
};

// GET /api/courses?search=&category=   (public)
exports.getCourses = async (req, res) => {
  const { search, category } = req.query;
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (search) filter.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

  const courses = await Course.find(filter)
    .select('-lessons.content -lessons.videoUrl')
    .populate('instructor', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: courses.length, courses });
};

// GET /api/courses/:id   (public; lesson content only for enrolled students, the owner or admin)
exports.getCourse = async (req, res) => {
  const course = await findCourse(req.params.id);
  const user = req.user;
  let enrollment = null;
  let canViewContent = false;

  if (user) {
    if (user.role === 'admin' || course.instructor._id.toString() === user._id.toString()) canViewContent = true;
    if (user.role === 'student') {
      enrollment = await Enrollment.findOne({ student: user._id, course: course._id });
      canViewContent = Boolean(enrollment);
    }
  }

  const data = course.toObject();
  if (!canViewContent) data.lessons = data.lessons.map(({ content, videoUrl, ...rest }) => rest);
  const studentCount = await Enrollment.countDocuments({ course: course._id });

  res.json({ success: true, course: data, studentCount, enrollment, canViewContent });
};

// GET /api/courses/mine   (instructor/admin: courses they teach, with student counts)
exports.getMyTeaching = async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { instructor: req.user._id };
  const courses = await Course.find(filter).populate('instructor', 'name').sort({ createdAt: -1 }).lean();
  const counts = await Enrollment.aggregate([
    { $match: { course: { $in: courses.map((c) => c._id) } } },
    { $group: { _id: '$course', n: { $sum: 1 } } },
  ]);
  const byId = Object.fromEntries(counts.map((c) => [c._id.toString(), c.n]));
  res.json({ success: true, courses: courses.map((c) => ({ ...c, studentCount: byId[c._id.toString()] || 0 })) });
};

// POST /api/courses   (instructor/admin)
exports.createCourse = async (req, res) => {
  const course = await Course.create({ ...pick(req.body), instructor: req.user._id });
  await course.populate('instructor', 'name email');
  res.status(201).json({ success: true, course });
};

// PUT /api/courses/:id   (owner instructor/admin)
exports.updateCourse = async (req, res) => {
  const course = await findCourse(req.params.id);
  assertCanManage(course, req.user);
  Object.assign(course, pick(req.body));
  await course.save();
  res.json({ success: true, course });
};

// DELETE /api/courses/:id   (owner instructor/admin) - also removes its enrollments
exports.deleteCourse = async (req, res) => {
  const course = await findCourse(req.params.id);
  assertCanManage(course, req.user);
  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted' });
};

// POST /api/courses/:id/lessons   (owner instructor/admin) - "upload lessons"
exports.addLesson = async (req, res) => {
  const course = await findCourse(req.params.id);
  assertCanManage(course, req.user);
  const { title, content, videoUrl, duration } = req.body || {};
  course.lessons.push({ title, content, videoUrl, duration });
  await course.save();
  res.status(201).json({ success: true, course });
};

// DELETE /api/courses/:id/lessons/:lessonId
exports.deleteLesson = async (req, res) => {
  const course = await findCourse(req.params.id);
  assertCanManage(course, req.user);
  const lesson = course.lessons.id(req.params.lessonId);
  if (!lesson) throw new AppError('Lesson not found', 404);
  lesson.deleteOne();
  await course.save();
  res.json({ success: true, course });
};

// GET /api/courses/:id/students   (owner instructor/admin)
exports.getCourseStudents = async (req, res) => {
  const course = await findCourse(req.params.id);
  assertCanManage(course, req.user);
  const enrollments = await Enrollment.find({ course: course._id }).populate('student', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, enrollments });
};
