# LearnHub frontend (React + Vite)

React 19 single-page app for LearnHub. See the main [README](../README.md) for the full project.

```bash
npm install
npm run dev      # http://localhost:5173, forwards /api to the backend on :5000
npm run build    # production bundle in dist/ (served by the Express server)
```

- `src/pages`: Home, Courses, CourseDetail, Login, Register, Student, Instructor and Admin dashboards
- `src/components`: reusable UI (NavBar, CourseCard, modals, alerts, ...)
- `src/services`: Axios API calls (`api.js` adds the JWT to every request)
- `src/context/AuthContext.jsx`: the logged-in user and token
- `src/routes`: React Router routes and the role-based `ProtectedRoute`

Set `VITE_API_URL` (see `.env.example`) only if the backend is hosted on a different domain.
