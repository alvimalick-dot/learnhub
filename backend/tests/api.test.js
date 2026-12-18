// End-to-end API tests: runs the real Express app against an in-memory MongoDB.
// Run: npm test
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'memory';
process.env.JWT_SECRET = 'test_secret_for_automated_tests';

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { connectDB, disconnectDB } = require('../config/db');
const app = require('../app');
const User = require('../models/User');

const api = request(app);
const tokens = {};
let courseId;
let lessonId;
let enrollmentId;

before(async () => {
  await connectDB('memory');
  // Admins cannot self-register, so create one directly in the database
  await User.create({ name: 'Admin', email: 'admin@test.com', password: 'secret123', role: 'admin' });
});
after(disconnectDB);

const auth = (role) => ({ Authorization: `Bearer ${tokens[role]}` });

describe('Authentication (JWT + bcrypt)', () => {
  test('POST /api/register creates a student and returns a JWT', async () => {
    const res = await api.post('/api/register').send({ name: 'Stu Dent', email: 'stu@test.com', password: 'secret123' });
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'student');
    assert.equal(res.body.user.password, undefined, 'password hash must never be returned');
    tokens.student = res.body.token;
  });

  test('POST /api/register creates an instructor', async () => {
    const res = await api.post('/api/register').send({ name: 'Ins Tructor', email: 'ins@test.com', password: 'secret123', role: 'instructor' });
    assert.equal(res.status, 201);
    tokens.instructor = res.body.token;
  });

  test('password is stored as a bcrypt hash', async () => {
    const u = await User.findOne({ email: 'stu@test.com' }).select('+password');
    assert.match(u.password, /^\$2[aby]\$10\$/);
  });

  test('cannot self-register as admin', async () => {
    const res = await api.post('/api/register').send({ name: 'Hacker', email: 'h@test.com', password: 'secret123', role: 'admin' });
    assert.equal(res.status, 400);
  });

  test('duplicate email -> 409 with clear message', async () => {
    const res = await api.post('/api/register').send({ name: 'Again', email: 'stu@test.com', password: 'secret123' });
    assert.equal(res.status, 409);
    assert.equal(res.body.message, 'An account with this email already exists');
  });

  test('invalid input -> 400 with validation messages', async () => {
    const res = await api.post('/api/register').send({ name: 'X', email: 'not-an-email', password: '123' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.length >= 2);
  });

  test('POST /api/login with correct credentials', async () => {
    const res = await api.post('/api/login').send({ email: 'admin@test.com', password: 'secret123' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.role, 'admin');
    tokens.admin = res.body.token;
  });

  test('POST /api/login with wrong password -> 401', async () => {
    const res = await api.post('/api/login').send({ email: 'admin@test.com', password: 'wrong' });
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  test('GET /api/me requires a token', async () => {
    assert.equal((await api.get('/api/me')).status, 401);
    assert.equal((await api.get('/api/me').set('Authorization', 'Bearer bad.token.here')).status, 401);
    const ok = await api.get('/api/me').set(auth('student'));
    assert.equal(ok.body.user.email, 'stu@test.com');
  });
});

describe('Courses CRUD + role-based access', () => {
  const course = { title: 'Testing Course', description: 'A course created by the automated tests.', category: 'Web Development', price: 25 };

  test('student cannot create a course (403)', async () => {
    const res = await api.post('/api/courses').set(auth('student')).send(course);
    assert.equal(res.status, 403);
  });

  test('anonymous user cannot create a course (401)', async () => {
    assert.equal((await api.post('/api/courses').send(course)).status, 401);
  });

  test('instructor creates a course (POST /api/courses)', async () => {
    const res = await api.post('/api/courses').set(auth('instructor')).send(course);
    assert.equal(res.status, 201);
    assert.equal(res.body.course.instructor.name, 'Ins Tructor');
    courseId = res.body.course._id;
  });

  test('invalid course data -> 400', async () => {
    const res = await api.post('/api/courses').set(auth('instructor')).send({ title: 'A', price: -5 });
    assert.equal(res.status, 400);
  });

  test('GET /api/courses lists courses (public) with search and filter', async () => {
    const all = await api.get('/api/courses');
    assert.equal(all.status, 200);
    assert.equal(all.body.count, 1);
    assert.equal((await api.get('/api/courses?search=testing')).body.count, 1);
    assert.equal((await api.get('/api/courses?category=Design')).body.count, 0);
  });

  test('PUT /api/courses/:id updates the course', async () => {
    const res = await api.put(`/api/courses/${courseId}`).set(auth('instructor')).send({ price: 30 });
    assert.equal(res.status, 200);
    assert.equal(res.body.course.price, 30);
  });

  test('instructor uploads a lesson', async () => {
    const res = await api.post(`/api/courses/${courseId}/lessons`).set(auth('instructor')).send({ title: 'Lesson 1', content: 'Secret content', duration: 10 });
    assert.equal(res.status, 201);
    lessonId = res.body.course.lessons[0]._id;
  });

  test('lesson content is hidden from users who are not enrolled', async () => {
    const res = await api.get(`/api/courses/${courseId}`);
    assert.equal(res.body.canViewContent, false);
    assert.equal(res.body.course.lessons[0].content, undefined);
  });

  test('another instructor cannot edit this course (403)', async () => {
    const other = await api.post('/api/register').send({ name: 'Other Ins', email: 'other@test.com', password: 'secret123', role: 'instructor' });
    const res = await api.put(`/api/courses/${courseId}`).set('Authorization', `Bearer ${other.body.token}`).send({ price: 1 });
    assert.equal(res.status, 403);
  });

  test('unknown / malformed course id -> 404 / 400', async () => {
    assert.equal((await api.get('/api/courses/64b000000000000000000000')).status, 404);
    assert.equal((await api.get('/api/courses/not-an-id')).status, 400);
  });
});

describe('Enrollment', () => {
  test('instructor cannot enroll (403)', async () => {
    assert.equal((await api.post('/api/enroll').set(auth('instructor')).send({ courseId })).status, 403);
  });

  test('student enrolls (POST /api/enroll)', async () => {
    const res = await api.post('/api/enroll').set(auth('student')).send({ courseId });
    assert.equal(res.status, 201);
    assert.equal(res.body.enrollment.progress, 0);
    enrollmentId = res.body.enrollment._id;
  });

  test('enrolling twice -> 409', async () => {
    const res = await api.post('/api/enroll').set(auth('student')).send({ courseId });
    assert.equal(res.status, 409);
    assert.equal(res.body.message, 'You are already enrolled in this course');
  });

  test('GET /api/my-courses returns the enrolled course', async () => {
    const res = await api.get('/api/my-courses').set(auth('student'));
    assert.equal(res.status, 200);
    assert.equal(res.body.enrollments.length, 1);
    assert.equal(res.body.enrollments[0].course.title, 'Testing Course');
  });

  test('enrolled student can now see lesson content', async () => {
    const res = await api.get(`/api/courses/${courseId}`).set(auth('student'));
    assert.equal(res.body.canViewContent, true);
    assert.equal(res.body.course.lessons[0].content, 'Secret content');
  });

  test('completing a lesson updates progress', async () => {
    const res = await api.put(`/api/enroll/${enrollmentId}/progress`).set(auth('student')).send({ lessonId });
    assert.equal(res.status, 200);
    assert.equal(res.body.enrollment.progress, 100);
  });
});

describe('Admin', () => {
  test('non-admin cannot read analytics (403)', async () => {
    assert.equal((await api.get('/api/admin/analytics').set(auth('instructor'))).status, 403);
  });

  test('admin reads analytics', async () => {
    const res = await api.get('/api/admin/analytics').set(auth('admin'));
    assert.equal(res.status, 200);
    assert.equal(res.body.analytics.totalCourses, 1);
    assert.equal(res.body.analytics.totalEnrollments, 1);
    assert.equal(res.body.analytics.revenue, 30);
  });

  test('admin lists users and changes a role', async () => {
    const users = await api.get('/api/admin/users').set(auth('admin'));
    assert.equal(users.body.users.length, 4);
    const other = users.body.users.find((u) => u.email === 'other@test.com');
    const res = await api.put(`/api/admin/users/${other._id}/role`).set(auth('admin')).send({ role: 'student' });
    assert.equal(res.body.user.role, 'student');
  });

  test('DELETE /api/courses/:id removes the course and its enrollments', async () => {
    const res = await api.delete(`/api/courses/${courseId}`).set(auth('instructor'));
    assert.equal(res.status, 200);
    assert.equal((await api.get('/api/my-courses').set(auth('student'))).body.enrollments.length, 0);
  });

  test('unknown API route -> 404 JSON', async () => {
    const res = await api.get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });
});
