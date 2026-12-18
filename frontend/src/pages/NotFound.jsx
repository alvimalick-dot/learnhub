import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Container className="py-5 text-center">
      <div className="display-1 fw-bold text-primary">404</div>
      <h2 className="fw-bold">Page not found</h2>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Button as={Link} to="/">Back to home</Button>
    </Container>
  );
}
