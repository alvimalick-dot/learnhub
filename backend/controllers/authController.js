const User = require('../models/User');
const AppError = require('../utils/AppError');
const generateToken = require('../utils/generateToken');

const sendAuth = (res, status, user) =>
  res.status(status).json({ success: true, token: generateToken(user), user });

// POST /api/register
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password) throw new AppError('Name, email and password are required', 400);

  // Users may sign up as student or instructor. Admin accounts cannot be self-created.
  if (role && !['student', 'instructor'].includes(role)) {
    throw new AppError('You can register only as a student or an instructor', 400);
  }

  const user = await User.create({ name, email, password, role: role || 'student' });
  sendAuth(res, 201, user);
};

// POST /api/login
exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new AppError('Email and password are required', 400);

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Invalid email or password', 401);

  sendAuth(res, 200, user);
};

// GET /api/me  (protected)
exports.me = async (req, res) => {
  res.json({ success: true, user: req.user });
};
