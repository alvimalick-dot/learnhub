import { Badge, Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/helpers';

const ROLE_COLORS = { admin: 'danger', instructor: 'warning', student: 'info' };

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { state: { success: 'You have been logged out.' } });
  };

  return (
    <Navbar expand="md" className="lh-navbar shadow-sm" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center gap-2">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          <span>Learn<span className="text-primary">Hub</span></span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
            <Nav.Link as={NavLink} to="/courses">Courses</Nav.Link>
            {user && <Nav.Link as={NavLink} to={dashboardPath(user.role)}>Dashboard</Nav.Link>}
          </Nav>
          {user ? (
            <div className="d-flex align-items-center gap-3">
              <span className="small">
                <span className="fw-semibold">{user.name}</span>{' '}
                <Badge bg={ROLE_COLORS[user.role]} className="text-capitalize">{user.role}</Badge>
              </span>
              <Button size="sm" variant="outline-secondary" onClick={handleLogout}>Logout</Button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Button as={Link} to="/login" size="sm" variant="outline-primary">Login</Button>
              <Button as={Link} to="/register" size="sm" variant="primary">Sign up</Button>
            </div>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
