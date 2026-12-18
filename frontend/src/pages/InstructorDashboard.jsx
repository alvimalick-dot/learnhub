import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Modal, Row, Table } from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import StatCard from '../components/StatCard';
import ConfirmModal from '../components/ConfirmModal';
import CourseFormModal from '../components/CourseFormModal';
import LessonManagerModal from '../components/LessonManagerModal';
import { useAuth } from '../context/AuthContext';
import { deleteCourse, getCourseStudents, getMyTeaching } from '../services/courseService';
import { formatPrice, getErrorMessage } from '../utils/helpers';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.welcome ? `Welcome, ${user.name}! Create your first course to start teaching.` : '');

  const [formCourse, setFormCourse] = useState(undefined); // undefined = closed, null = new, object = edit
  const [lessonCourse, setLessonCourse] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [students, setStudents] = useState(null); // { course, list }
  const [busy, setBusy] = useState(false);

  const load = () =>
    getMyTeaching()
      .then(setCourses)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  // The list is re-fetched from the backend after each change, so it always shows stored data
  const handleSaved = async (course, action) => {
    setFormCourse(undefined);
    setSuccess(`Course "${course.title}" ${action} successfully`);
    await load();
  };

  const handleLessonsChanged = (updated) => {
    setCourses(courses.map((c) => (c._id === updated._id ? { ...c, lessons: updated.lessons } : c)));
    setLessonCourse(updated);
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteCourse(toDelete._id);
      setSuccess(`Course "${toDelete.title}" deleted`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  const showStudents = async (course) => {
    try {
      setStudents({ course, list: await getCourseStudents(course._id) });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const totalStudents = courses.reduce((s, c) => s + c.studentCount, 0);
  const totalLessons = courses.reduce((s, c) => s + c.lessons.length, 0);
  const revenue = courses.reduce((s, c) => s + c.studentCount * c.price, 0);

  return (
    <Container className="py-5">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <Badge bg="warning" text="dark" className="mb-2">Instructor dashboard</Badge>
          <h1 className="fw-bold mb-0">Teaching studio</h1>
          <p className="text-muted mb-0">Create courses, upload lessons and follow your students.</p>
        </div>
        <Button onClick={() => setFormCourse(null)} data-testid="new-course-btn">+ New course</Button>
      </div>

      <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage message={error} onClose={() => setError('')} />

      <Row className="g-3 mb-4">
        <Col sm={6} lg={3}><StatCard label="My courses" value={courses.length} icon="📚" /></Col>
        <Col sm={6} lg={3}><StatCard label="Total students" value={totalStudents} icon="👥" color="info" /></Col>
        <Col sm={6} lg={3}><StatCard label="Lessons uploaded" value={totalLessons} icon="🎬" color="warning" /></Col>
        <Col sm={6} lg={3}><StatCard label="Revenue" value={`$${revenue}`} icon="💰" color="success" /></Col>
      </Row>

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <h5 className="fw-bold mb-3">My courses</h5>
          {loading ? (
            <Loader />
          ) : courses.length === 0 ? (
            <p className="text-muted mb-0">You have not created any courses yet. Click <strong>+ New course</strong> to begin.</p>
          ) : (
            <Table responsive hover className="align-middle mb-0">
              <thead>
                <tr><th>Title</th><th>Category</th><th>Price</th><th>Lessons</th><th>Students</th><th className="text-end">Actions</th></tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td><Link to={`/courses/${c._id}`} className="fw-semibold text-decoration-none">{c.title}</Link></td>
                    <td><small>{c.category}</small></td>
                    <td>{formatPrice(c.price)}</td>
                    <td>{c.lessons.length}</td>
                    <td>
                      <Button variant="link" size="sm" className="p-0" onClick={() => showStudents(c)}>{c.studentCount}</Button>
                    </td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" variant="outline-primary" className="me-1" onClick={() => setLessonCourse(c)}>Lessons</Button>
                      <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => setFormCourse(c)}>Edit</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setToDelete(c)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <CourseFormModal show={formCourse !== undefined} course={formCourse} onHide={() => setFormCourse(undefined)} onSaved={handleSaved} />
      <LessonManagerModal show={Boolean(lessonCourse)} course={lessonCourse} onHide={() => setLessonCourse(null)} onChanged={handleLessonsChanged} />
      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete course?"
        body={`"${toDelete?.title}" and all its enrollments will be permanently deleted.`}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />

      <Modal show={Boolean(students)} onHide={() => setStudents(null)} centered>
        <Modal.Header closeButton><Modal.Title as="h5">Students in {students?.course.title}</Modal.Title></Modal.Header>
        <Modal.Body>
          {students?.list.length === 0 ? (
            <p className="text-muted mb-0">No students enrolled yet.</p>
          ) : (
            <Table size="sm" className="mb-0">
              <thead><tr><th>Name</th><th>Email</th><th>Progress</th></tr></thead>
              <tbody>
                {students?.list.map((e) => (
                  <tr key={e._id}><td>{e.student?.name}</td><td>{e.student?.email}</td><td>{e.progress}%</td></tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
}
