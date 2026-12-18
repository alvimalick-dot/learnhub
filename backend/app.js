const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { CLIENT_URL, NODE_ENV } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: CLIENT_URL.split(','), credentials: true }));
app.use(express.json({ limit: '1mb' }));
if (NODE_ENV === 'development') app.use(morgan('dev'));

// ---- REST API ----
app.get('/api/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));
app.use('/api', require('./routes/authRoutes'));        // POST /api/register, POST /api/login, GET /api/me
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api', require('./routes/enrollmentRoutes'));  // POST /api/enroll, GET /api/my-courses
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api', notFound);

// ---- Production: serve the built React app from the same server ----
const clientBuild = path.join(__dirname, '..', 'frontend', 'dist');
if (NODE_ENV === 'production' && fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientBuild, 'index.html')));
}

app.use(errorHandler);

module.exports = app;
