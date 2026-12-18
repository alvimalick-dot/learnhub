import { Badge, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { categoryGradient, formatPrice, initials } from '../utils/helpers';

// Reusable card that receives one course through props
export default function CourseCard({ course }) {
  const lessonCount = course.lessons?.length || 0;
  return (
    <Card className="course-card h-100 border-0 shadow-sm">
      <Link to={`/courses/${course._id}`} className="course-thumb" style={{ background: categoryGradient(course.category) }}>
        <span>{initials(course.title)}</span>
      </Link>
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <Badge bg="light" text="dark" className="border">{course.category}</Badge>
          <small className="text-muted">{course.level}</small>
        </div>
        <Card.Title as="h5" className="mb-1">
          <Link to={`/courses/${course._id}`} className="stretched-link text-decoration-none text-dark">{course.title}</Link>
        </Card.Title>
        <Card.Text className="text-muted small flex-grow-1 clamp-2">{course.description}</Card.Text>
        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <small className="text-muted">
            {course.instructor?.name || 'Unknown instructor'} · {lessonCount} lesson{lessonCount === 1 ? '' : 's'}
          </small>
          <span className="fw-bold text-primary">{formatPrice(course.price)}</span>
        </div>
      </Card.Body>
    </Card>
  );
}
