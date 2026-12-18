import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, ProgressBar, Row } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import StatCard from '../components/StatCard';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { getMyCourses, unenroll } from '../services/enrollmentService';
import { categoryGradient, getErrorMessage, initials } from '../utils/helpers';

export default function StudentDashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.welcome ? `Welcome to LearnHub, ${user.name}! Browse the catalogue to enroll in your first course.` : '');
  const [toRemove, setToRemove] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getMyCourses()
      .then(setEnrollments)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const confirmUnenroll = async () => {
    setBusy(true);
    try {
      await unenroll(toRemove._id);
      setEnrollments(enrollments.filter((e) => e._id !== toRemove._id));
      setSuccess(`You left "${toRemove.course.title}"`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
      setToRemove(null);
    }
  };

  const completed = enrollments.filter((e) => e.progress === 100).length;
  const avg = enrollments.length ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length) : 0;

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <Badge bg="info" className="mb-2">Student dashboard</Badge>
          <h1 className="fw-bold mb-0">Hi, {user.name.split(' ')[0]} 👋</h1>
          <p className="text-muted mb-0">Pick up where you left off.</p>
        </div>
        <Button as={Link} to="/courses">+ Find more courses</Button>
      </div>

      <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage message={error} onClose={() => setError('')} />

      <Row className="g-3 mb-4">
        <Col md={4}><StatCard label="Enrolled courses" value={enrollments.length} icon="📚" /></Col>
        <Col md={4}><StatCard label="Completed" value={completed} icon="🏆" color="success" /></Col>
        <Col md={4}><StatCard label="Average progress" value={`${avg}%`} icon="📈" color="warning" /></Col>
      </Row>

      <h4 className="fw-bold mb-3">My enrolled courses</h4>
      {loading ? (
        <Loader text="Loading your courses..." />
      ) : enrollments.length === 0 ? (
        <Card className="border-0 shadow-sm text-center p-5">
          <div className="fs-1">🎒</div>
          <p className="text-muted">You have not enrolled in any course yet.</p>
          <div><Button as={Link} to="/courses">Browse courses</Button></div>
        </Card>
      ) : (
        <Row className="g-3">
          {enrollments.map((e) => (
            <Col md={6} key={e._id}>
              <Card className="border-0 shadow-sm h-100" data-testid="enrolled-course">
                <Card.Body className="d-flex gap-3">
                  <div className="mini-thumb" style={{ background: categoryGradient(e.course.category) }}>{initials(e.course.title)}</div>
                  <div className="flex-grow-1">
                    <h6 className="fw-bold mb-0">{e.course.title}</h6>
                    <small className="text-muted">{e.course.instructor?.name} · {e.course.lessons.length} lessons</small>
                    <div className="d-flex justify-content-between small mt-2 mb-1">
                      <span>Progress</span>
                      <span>{e.progress}%</span>
                    </div>
                    <ProgressBar now={e.progress} variant={e.progress === 100 ? 'success' : 'primary'} style={{ height: 8 }} />
                    <div className="d-flex gap-2 mt-3">
                      <Button as={Link} to={`/courses/${e.course._id}`} size="sm">{e.progress === 0 ? 'Start' : e.progress === 100 ? 'Review' : 'Continue'}</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setToRemove(e)}>Unenroll</Button>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <ConfirmModal
        show={Boolean(toRemove)}
        title="Leave course?"
        body={`Your progress in "${toRemove?.course.title}" will be lost.`}
        confirmText="Unenroll"
        busy={busy}
        onConfirm={confirmUnenroll}
        onCancel={() => setToRemove(null)}
      />
    </Container>
  );
}
