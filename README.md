# LearnHub: MERN Stack Learning Management System

LearnHub is a full-stack learning management system built with **MongoDB, Express, React and Node.js**.
Students browse and enroll in courses and track their progress. Instructors create courses and upload
lessons. Admins manage users and courses and view platform analytics.

> React & Node JS (MERN Stack) final project, Batch 3. Covers Question 1 (MERN LMS) and Question 2
> (authentication, role-based access, enrollment and deployment).
> Author: **Abdul Moeed Alvi** (HP2025786@AB)
> Repository: https://github.com/alvimalick-dot/learnhub

---

## Features

| Area | What it does |
|---|---|
| **Public pages** | Home, course listing with search and category filter, course detail with lesson outline |
| **Authentication** | Register and login with **JWT**; passwords hashed with **bcrypt**; secrets in `.env` |
| **Roles** | **Admin**: manage users (change role, delete) and courses, view analytics. **Instructor**: create, edit and delete own courses, upload lessons, see enrolled students. **Student**: browse, enroll, view enrolled courses, track progress |
| **Protected routes** | Backend `protect` and `authorize(...roles)` middleware; frontend `ProtectedRoute` redirects to Login or a 403 page |
| **Enrollment** | `Enrollment` model (student, course, progress); lessons unlock after enrolling; lessons can be marked complete |
| **Error handling** | Client-side form validation plus clear server messages (400 validation, 401, 403, 404, 409 duplicate) |
| **Testing** | 30 automated API tests (Node test runner + Supertest + in-memory MongoDB) |
| **Deployment-ready** | `npm run build` creates the React production bundle, which the Express server serves in production |

## Technologies

- **Frontend:** React 19, React Router 7, Axios, Bootstrap 5 / React Bootstrap, Vite
- **Backend:** Node.js, Express 5, Mongoose 9, JSON Web Token, bcryptjs, dotenv, cors, morgan
- **Database:** MongoDB (local, Atlas, or the built-in in-memory server for demos)
- **Testing:** `node:test`, Supertest, mongodb-memory-server

## Project structure

```
LearnHub/
├── backend/
│   ├── config/         db.js (MongoDB connection), env.js (reads .env)
│   ├── controllers/    authController, courseController, enrollmentController, adminController
│   ├── middleware/     auth.js (protect + authorize), optionalAuth.js, errorHandler.js
│   ├── models/         User.js, Course.js (with lessons), Enrollment.js
│   ├── routes/         authRoutes, courseRoutes, enrollmentRoutes, adminRoutes
│   ├── scripts/        seed.js (demo data)
│   ├── tests/          api.test.js (30 API tests)
│   ├── app.js          Express app (routes, middleware, serves React build in production)
│   └── server.js       Entry point: connects to MongoDB and starts the server
├── frontend/
│   └── src/
│       ├── components/ NavBar, Footer, CourseCard, CourseFormModal, LessonManagerModal, ...
│       ├── context/    AuthContext (logged-in user + JWT)
│       ├── pages/      Home, Courses, CourseDetail, Login, Register,
│       │               StudentDashboard, InstructorDashboard, AdminDashboard, Unauthorized, NotFound
│       ├── routes/     AppRoutes (React Router), ProtectedRoute (role guard)
│       ├── services/   api.js (Axios + JWT interceptor), auth/course/enrollment/admin services
│       └── utils/      helpers.js
├── docs/
│   ├── LearnHub_Project_Report.pdf
│   ├── LearnHub.postman_collection.json
│   └── screenshots/
├── package.json        root scripts for building and starting (deployment)
└── render.yaml         one-click deployment config for Render
```

## Installation and running

**Requirements:** Node.js 18 or newer. MongoDB is optional (see `MONGO_URI=memory` below).

### 1. Install

```bash
cd LearnHub
npm run install:all        # installs backend and frontend dependencies
```

### 2. Configure environment variables

```bash
cd backend
cp .env.example .env       # on Windows: copy .env.example .env
```

Edit `backend/.env`:

| Variable | Example | Purpose |
|---|---|---|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/learnhub`, an Atlas URI, or `memory` | Database. `memory` starts a temporary MongoDB, so nothing needs installing |
| `JWT_SECRET` | a long random string | Signs login tokens (never hard-coded) |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed frontend origin (CORS) |
| `SEED_ON_START` | `true` / `false` | Fill the database with demo data on start |

Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 3. Load demo data (when using a real MongoDB)

```bash
cd backend
npm run seed
```

### 4a. Development mode (two terminals, hot reload)

```bash
cd backend  && npm run dev     # API on http://localhost:5000
cd frontend && npm run dev     # React on http://localhost:5173 (proxies /api to :5000)
```

### 4b. Production mode (one server)

```bash
npm run build                  # from LearnHub/: builds frontend/dist
cd backend
NODE_ENV=production npm start  # Windows PowerShell: $env:NODE_ENV="production"; npm start
```

Open http://localhost:5000. Express serves both the API and the React app.

### 5. Run the tests

```bash
cd backend
npm test                       # 30 tests, needs no MongoDB installation
```

## Demo accounts

All passwords: `password123`

| Role | Email |
|---|---|
| Admin | admin@learnhub.com |
| Instructor | sara@learnhub.com, bilal@learnhub.com |
| Student | ali@learnhub.com, fatima@learnhub.com, hamza@learnhub.com |

## REST API

Base URL: `/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Create an account (student or instructor) |
| POST | `/login` | Public | Log in and receive a JWT |
| GET | `/me` | Logged in | Current user |
| GET | `/courses?search=&category=` | Public | List courses |
| GET | `/courses/:id` | Public | Course detail (lesson content only for enrolled students, the owner or admin) |
| POST | `/courses` | Instructor, Admin | Create a course |
| PUT | `/courses/:id` | Owner, Admin | Update a course |
| DELETE | `/courses/:id` | Owner, Admin | Delete a course and its enrollments |
| GET | `/courses/mine` | Instructor, Admin | Courses I teach, with student counts |
| POST | `/courses/:id/lessons` | Owner, Admin | Upload a lesson |
| DELETE | `/courses/:id/lessons/:lessonId` | Owner, Admin | Remove a lesson |
| GET | `/courses/:id/students` | Owner, Admin | Students enrolled in a course |
| POST | `/enroll` | Student | Enroll: `{ "courseId": "..." }` |
| GET | `/my-courses` | Student | My enrolled courses |
| PUT | `/enroll/:id/progress` | Student | Toggle a lesson as completed: `{ "lessonId": "..." }` |
| DELETE | `/enroll/:id` | Student | Unenroll |
| GET | `/admin/users` | Admin | All users |
| PUT | `/admin/users/:id/role` | Admin | Change a user's role |
| DELETE | `/admin/users/:id` | Admin | Delete a user |
| GET | `/admin/analytics` | Admin | Totals, users by role, courses by category, popular courses |

A ready-made Postman collection is in `docs/LearnHub.postman_collection.json`.

## Deployment (Render + MongoDB Atlas)

1. Create a free MongoDB Atlas cluster and copy its connection string.
2. Push this folder to a GitHub repository.
3. On Render, choose **New > Blueprint** and select the repository. `render.yaml` sets the build
   (`npm run build`) and start (`npm start`) commands.
4. In the Render dashboard, set `MONGO_URI` to the Atlas string. `JWT_SECRET` is generated automatically.
5. Run `npm run seed` once from the Render shell to load the demo data (optional).
