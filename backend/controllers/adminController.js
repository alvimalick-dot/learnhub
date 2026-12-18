const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const AppError = require('../utils/AppError');
const { ROLES } = require('../models/User');

// GET /api/admin/users
exports.getUsers = async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, users });
};

// PUT /api/admin/users/:id/role   body: { role }
exports.updateRole = async (req, res) => {
  const { role } = req.body || {};
  if (!ROLES.includes(role)) throw new AppError('Role must be admin, instructor or student', 400);
  if (req.params.id === req.user._id.toString()) throw new AppError('You cannot change your own role', 400);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: 'after', runValidators: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, user });
};

// DELETE /api/admin/users/:id   - removes the user, their enrollments and courses they teach
exports.deleteUser = async (req, res) => {
  if (req.params.id === req.user._id.toString()) throw new AppError('You cannot delete your own account', 400);
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  const taught = await Course.find({ instructor: user._id }).select('_id');
  await Enrollment.deleteMany({ $or: [{ student: user._id }, { course: { $in: taught.map((c) => c._id) } }] });
  await Course.deleteMany({ instructor: user._id });
  await user.deleteOne();
  res.json({ success: true, message: `User ${user.email} deleted` });
};

// GET /api/admin/analytics
exports.getAnalytics = async (_req, res) => {
  const [totalUsers, totalCourses, totalEnrollments, usersByRole, coursesByCategory, popular, avgProgress] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Course.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Enrollment.aggregate([
      { $group: { _id: '$course', students: { $sum: 1 }, avgProgress: { $avg: '$progress' } } },
      { $sort: { students: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $project: { _id: 0, courseId: '$_id', title: '$course.title', price: '$course.price', students: 1, avgProgress: { $round: ['$avgProgress', 0] } } },
    ]),
    Enrollment.aggregate([{ $group: { _id: null, avg: { $avg: '$progress' } } }]),
  ]);

  // potential revenue = sum of course price for every enrollment
  const revenueAgg = await Enrollment.aggregate([
    { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'c' } },
    { $unwind: '$c' },
    { $group: { _id: null, total: { $sum: '$c.price' } } },
  ]);

  res.json({
    success: true,
    analytics: {
      totalUsers,
      totalCourses,
      totalEnrollments,
      revenue: revenueAgg[0]?.total || 0,
      averageProgress: Math.round(avgProgress[0]?.avg || 0),
      usersByRole: Object.fromEntries(usersByRole.map((r) => [r._id, r.count])),
      coursesByCategory: coursesByCategory.map((c) => ({ category: c._id, count: c.count })),
      popularCourses: popular,
    },
  });
};
