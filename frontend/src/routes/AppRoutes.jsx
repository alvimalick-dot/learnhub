import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import Home from '../pages/Home';
import Courses from '../pages/Courses';
import CourseDetail from '../pages/CourseDetail';
import Login from '../pages/Login';
import Register from '../pages/Register';
import StudentDashboard from '../pages/StudentDashboard';
import InstructorDashboard from '../pages/InstructorDashboard';
import AdminDashboard from '../pages/AdminDashboard';
import Unauthorized from '../pages/Unauthorized';
import NotFound from '../pages/NotFound';
import { dashboardPath } from '../utils/helpers';

// /dashboard sends each user to the dashboard for their role
function DashboardRedirect() {
  const { user } = useAuth();
  return <Navigate to={dashboardPath(user.role)} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Home />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/courses/:id" element={<CourseDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Any logged-in user */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />
      </Route>

      {/* Role-based pages */}
      <Route element={<ProtectedRoute roles={['student']} />}>
        <Route path="/dashboard/student" element={<StudentDashboard />} />
      </Route>
      <Route element={<ProtectedRoute roles={['instructor']} />}>
        <Route path="/dashboard/instructor" element={<InstructorDashboard />} />
      </Route>
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
