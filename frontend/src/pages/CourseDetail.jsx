import { useCallback, useEffect, useState } from 'react';
import { Accordion, Badge, Button, Card, Col, Container, Form, ProgressBar, Row } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import { useAuth } from '../context/AuthContext';
import { getCourse } from '../services/courseService';
import { enroll, toggleLesson } from '../services/enrollmentService';
import { categoryGradient, dashboardPath, formatPrice, getErrorMessage, initials, totalMinutes } from '../utils/helpers';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    return getCourse(id)
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleEnroll = async () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${id}`, message: 'Log in as a student to enroll in this course.' } });
    setBusy(true);
    setError('');
    try {
      const res = await enroll(id);
      setSuccess(`${res.message}. You can now open every lesson below.`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (lessonId) => {
    try {
      const enrollment = await toggleLesson(data.enrollment._id, lessonId);
      setData({ ...data, enrollment });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader text="Loading course..." />;
  if (!data) {
    return (
      <Container className="py-5">
        <AlertMessage message={error || 'Course not found'} />
        <Link to="/courses">← Back to courses</Link>
      </Container>
    );
  }

  const { course, enrollment, canViewContent, studentCount } = data;
  const isOwner = user && (user.role === 'admin' || course.instructor?._id === user._id);
  const done = new Set((enrollment?.completedLessons || []).map(String));

  return (
    <>
      <section className="course-hero text-white" style={{ background: categoryGradient(course.category) }}>
        <Container className="py-5">
          <Link to="/courses" className="text-white-50 small text-decoration-none">← All courses</Link>
          <div className="d-flex gap-2 my-2">
            <Badge bg="light" text="dark">{course.category}</Badge>
            <Badge bg="dark" className="bg-opacity-25">{course.level}</Badge>
          </div>
          <h1 className="fw-bold">{course.title}</h1>
          <p className="lead mb-2 opacity-75">{course.description}</p>
          <div className="small opacity-75">
            Instructor: <strong>{course.instructor?.name}</strong> · {course.lessons.length} lessons · {totalMinutes(course.lessons)} min · {studentCount} student{studentCount === 1 ? '' : 's'} enrolled
          </div>
        </Container>
      </section>

      <Container className="py-4">
        <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />
        <AlertMessage message={error} onClose={() => setError('')} />
        <Row className="g-4">
          <Col lg={8}>
            <h4 className="fw-bold mb-3">Course content</h4>
            {course.lessons.length === 0 ? (
              <p className="text-muted">The instructor has not uploaded any lessons yet.</p>
            ) : canViewContent ? (
              <Accordion defaultActiveKey="0" alwaysOpen>
                {course.lessons.map((lesson, i) => (
                  <Accordion.Item eventKey={String(i)} key={lesson._id}>
                    <Accordion.Header>
                      <span className={`me-2 lesson-dot ${done.has(lesson._id) ? 'done' : ''}`}>{done.has(lesson._id) ? '✓' : i + 1}</span>
                      {lesson.title}
                      <small className="text-muted ms-2">({lesson.duration || 0} min)</small>
                    </Accordion.Header>
                    <Accordion.Body>
                      <p className="mb-2">{lesson.content || 'No notes for this lesson.'}</p>
                      {lesson.videoUrl && <p><a href={lesson.videoUrl} target="_blank" rel="noreferrer">▶ Watch video</a></p>}
                      {enrollment && (
                        <Form.Check
                          type="switch"
                          id={`done-${lesson._id}`}
                          label="Mark as completed"
                          checked={done.has(lesson._id)}
                          onChange={() => handleToggle(lesson._id)}
                        />
                      )}
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            ) : (
              <Card className="border-0 shadow-sm">
                <Card.Body>
                  <ul className="list-unstyled mb-0">
                    {course.lessons.map((lesson, i) => (
                      <li key={lesson._id} className="d-flex justify-content-between py-2 border-bottom">
                        <span>🔒 {i + 1}. {lesson.title}</span>
                        <small className="text-muted">{lesson.duration || 0} min</small>
                      </li>
                    ))}
                  </ul>
                  <p className="small text-muted mt-3 mb-0">Enroll to unlock the lesson content.</p>
                </Card.Body>
              </Card>
            )}
          </Col>

          <Col lg={4}>
            <Card className="border-0 shadow-sm sticky-lg-top" style={{ top: 90 }}>
              <div className="course-thumb rounded-top" style={{ background: categoryGradient(course.category) }}>
                <span>{initials(course.title)}</span>
              </div>
              <Card.Body>
                <div className="fs-3 fw-bold mb-3">{formatPrice(course.price)}</div>
                {enrollment ? (
                  <>
                    <div className="d-flex justify-content-between small mb-1"><span>Your progress</span><span>{enrollment.progress}%</span></div>
                    <ProgressBar now={enrollment.progress} variant="success" className="mb-3" />
                    <Badge bg="success" className="mb-3">✓ You are enrolled</Badge>
                    <Button as={Link} to={dashboardPath('student')} variant="outline-primary" className="w-100">Go to my courses</Button>
                  </>
                ) : isOwner ? (
                  <Button as={Link} to={dashboardPath(user.role)} className="w-100" variant="warning">Manage this course</Button>
                ) : user && user.role !== 'student' ? (
                  <AlertMessage variant="info" message={`Only students can enroll. You are logged in as ${user.role}.`} />
                ) : (
                  <Button className="w-100" size="lg" onClick={handleEnroll} disabled={busy} data-testid="enroll-btn">
                    {busy ? 'Enrolling...' : user ? 'Enroll now' : 'Log in to enroll'}
                  </Button>
                )}
                <ul className="small text-muted mt-3 mb-0 ps-3">
                  <li>{course.lessons.length} lessons ({totalMinutes(course.lessons)} min)</li>
                  <li>Level: {course.level}</li>
                  <li>Progress tracking</li>
                </ul>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
}
