const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { JWT_SECRET } = require('../config/env');

// protect: requires a valid "Authorization: Bearer <token>" header
const protect = async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw new AppError('Not authorized: please log in', 401);

  let decoded;
  try {
    decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Session expired: please log in again' : 'Not authorized: invalid token';
    throw new AppError(msg, 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('Not authorized: user no longer exists', 401);
  req.user = user;
  next();
};

// authorize('admin', 'instructor'): role-based access control, used after protect
const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new AppError(`Access denied: this action requires role ${roles.join(' or ')}`, 403);
  }
  next();
};

module.exports = { protect, authorize };
