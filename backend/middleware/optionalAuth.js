const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../config/env');

// Attaches req.user when a valid token is sent, but never blocks the request (used on public pages)
module.exports = async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch {
      /* ignore invalid token on public routes */
    }
  }
  next();
};
