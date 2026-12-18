import { Container } from 'react-bootstrap';

export default function Footer() {
  return (
    <footer className="lh-footer mt-auto py-4">
      <Container className="d-flex flex-column flex-md-row justify-content-between small">
        <span>© {new Date().getFullYear()} LearnHub, a MERN stack learning management system</span>
        <span>Built with MongoDB · Express · React · Node.js</span>
      </Container>
    </footer>
  );
}
