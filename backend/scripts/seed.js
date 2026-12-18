// Seeds the database with demo users, courses, lessons and enrollments.
// Run: npm run seed      (uses MONGO_URI from .env)
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const PASSWORD = 'password123';

const lessons = (topic) => [
  { title: `Introduction to ${topic}`, content: `Welcome! In this lesson we cover what ${topic} is and why it matters.`, duration: 12 },
  { title: `${topic} fundamentals`, content: `Core concepts of ${topic} explained step by step with examples.`, duration: 25 },
  { title: `Hands-on ${topic} project`, content: `Build a small real-world project that applies everything learned about ${topic}.`, duration: 40 },
  { title: `${topic}: best practices & next steps`, content: `Tips, common mistakes and where to go next with ${topic}.`, duration: 15 },
];

async function seed() {
  await Promise.all([Enrollment.deleteMany(), Course.deleteMany(), User.deleteMany()]);

  // User.create runs the bcrypt pre-save hook for each user
  const [admin, sara, bilal, ali, fatima, hamza] = await User.create([
    { name: 'Admin User', email: 'admin@learnhub.com', password: PASSWORD, role: 'admin' },
    { name: 'Sara Khan', email: 'sara@learnhub.com', password: PASSWORD, role: 'instructor' },
    { name: 'Bilal Ahmed', email: 'bilal@learnhub.com', password: PASSWORD, role: 'instructor' },
    { name: 'Ali Raza', email: 'ali@learnhub.com', password: PASSWORD, role: 'student' },
    { name: 'Fatima Noor', email: 'fatima@learnhub.com', password: PASSWORD, role: 'student' },
    { name: 'Hamza Tariq', email: 'hamza@learnhub.com', password: PASSWORD, role: 'student' },
  ]);

  const courses = await Course.create([
    { title: 'React from Zero to Hero', description: 'Learn React components, props, state, hooks, React Router and how to talk to a REST API with Axios.', instructor: sara._id, category: 'Web Development', price: 49, level: 'Beginner', lessons: lessons('React') },
    { title: 'Node.js & Express REST APIs', description: 'Build secure RESTful APIs with Node.js, Express, MongoDB, Mongoose, JWT authentication and middleware.', instructor: sara._id, category: 'Web Development', price: 59, level: 'Intermediate', lessons: lessons('Express') },
    { title: 'MongoDB for Developers', description: 'Schema design, CRUD, indexes and aggregation pipelines with MongoDB and Mongoose.', instructor: bilal._id, category: 'Web Development', price: 39, level: 'Intermediate', lessons: lessons('MongoDB') },
    { title: 'Python for Data Science', description: 'Pandas, NumPy and Matplotlib for cleaning, analysing and visualising real datasets.', instructor: bilal._id, category: 'Data Science', price: 69, level: 'Beginner', lessons: lessons('Pandas') },
    { title: 'Machine Learning Essentials', description: 'Regression, classification, clustering and model evaluation with scikit-learn.', instructor: bilal._id, category: 'Data Science', price: 79, level: 'Advanced', lessons: lessons('Machine Learning') },
    { title: 'UI/UX Design Principles', description: 'Typography, colour, layout, accessibility and prototyping for modern web and mobile apps.', instructor: sara._id, category: 'Design', price: 29, level: 'Beginner', lessons: lessons('UI Design') },
    { title: 'Flutter Mobile Apps', description: 'Create cross-platform mobile apps for Android and iOS with Flutter and Dart.', instructor: bilal._id, category: 'Mobile Development', price: 0, level: 'Beginner', lessons: lessons('Flutter') },
    { title: 'Freelancing & Personal Branding', description: 'Win clients, price your work and build a portfolio that gets you hired.', instructor: sara._id, category: 'Business', price: 19, level: 'Beginner', lessons: lessons('Freelancing') },
  ]);

  const done = (course, n) => course.lessons.slice(0, n).map((l) => l._id);
  const enr = (student, course, n) => ({ student: student._id, course: course._id, completedLessons: done(course, n), progress: Math.round((n / course.lessons.length) * 100) });

  await Enrollment.create([
    enr(ali, courses[0], 3), enr(ali, courses[1], 1), enr(ali, courses[3], 0),
    enr(fatima, courses[0], 4), enr(fatima, courses[4], 2), enr(fatima, courses[5], 1),
    enr(hamza, courses[0], 1), enr(hamza, courses[2], 2),
  ]);

  console.log(`Seeded: 6 users, ${courses.length} courses, 8 enrollments. All demo passwords: ${PASSWORD}`);
  return { admin, sara, bilal, ali, fatima, hamza, courses };
}

module.exports = { seed, PASSWORD };

if (require.main === module) {
  const { MONGO_URI } = require('../config/env');
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB(MONGO_URI)
    .then(seed)
    .then(disconnectDB)
    .catch((err) => { console.error(err); process.exit(1); });
}
