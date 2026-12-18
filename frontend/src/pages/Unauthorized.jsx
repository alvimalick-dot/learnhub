import { Button, Container } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/helpers';

export default function Unauthorized() {
  const { user } = useAuth();
  const location = useLocation();
  return (
    <Container className="py-5 text-center">
      <div className="display-1">🚫</div>
      <h1 className="fw-bold">403: Access denied</h1>
      <p className="text-muted">
        {location.state?.from ? <>The page <code>{location.state.from}</code> is not available for</> : <>This page is not available for</>}{' '}
        your role{user ? <> (<strong className="text-capitalize">{user.role}</strong>)</> : null}.
      </p>
      <Button as={Link} to={user ? dashboardPath(user.role) : '/'}>Go to my dashboard</Button>
    </Container>
  );
}
