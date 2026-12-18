import { useEffect, useState } from 'react';
import { Button, Col, Form, ListGroup, Modal, Row } from 'react-bootstrap';
import AlertMessage from './AlertMessage';
import { addLesson, deleteLesson } from '../services/courseService';
import { getErrorMessage } from '../utils/helpers';

const EMPTY = { title: '', content: '', videoUrl: '', duration: '' };

/** Instructor tool to upload (add) and remove lessons of a course. */
export default function LessonManagerModal({ show, course, onHide, onChanged }) {
  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  // Reset only when the modal opens or a different course is chosen (not after each lesson change)
  const courseId = course?._id;
  useEffect(() => {
    if (show && course) {
      setLessons(course.lessons || []);
      setForm(EMPTY);
      setError('');
      setSuccess('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, courseId]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 2) return setError('Lesson title is required');
    setBusy(true);
    setError('');
    try {
      const updated = await addLesson(course._id, { ...form, duration: Number(form.duration) || 0 });
      setLessons(updated.lessons);
      setForm(EMPTY);
      setSuccess(`Lesson "${form.title}" uploaded`);
      onChanged(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (lesson) => {
    setBusy(true);
    try {
      const updated = await deleteLesson(course._id, lesson._id);
      setLessons(updated.lessons);
      setSuccess(`Lesson "${lesson.title}" removed`);
      onChanged(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title as="h5">Lessons: {course?.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <AlertMessage message={error} onClose={() => setError('')} />
        <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />
        {lessons.length === 0 ? (
          <p className="text-muted">No lessons yet. Add the first one below.</p>
        ) : (
          <ListGroup className="mb-4">
            {lessons.map((l, i) => (
              <ListGroup.Item key={l._id} className="d-flex justify-content-between align-items-center">
                <span>
                  <span className="text-muted me-2">{i + 1}.</span>
                  {l.title} <small className="text-muted">({l.duration || 0} min)</small>
                </span>
                <Button size="sm" variant="outline-danger" disabled={busy} onClick={() => remove(l)}>Remove</Button>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
        <h6 className="fw-bold">Upload a new lesson</h6>
        <Form onSubmit={submit}>
          <Row className="g-2">
            <Col md={8}>
              <Form.Control name="title" value={form.title} onChange={change} placeholder="Lesson title" aria-label="Lesson title" />
            </Col>
            <Col md={4}>
              <Form.Control type="number" min="0" name="duration" value={form.duration} onChange={change} placeholder="Duration (min)" aria-label="Duration" />
            </Col>
            <Col md={12}>
              <Form.Control name="videoUrl" value={form.videoUrl} onChange={change} placeholder="Video URL (optional)" aria-label="Video URL" />
            </Col>
            <Col md={12}>
              <Form.Control as="textarea" rows={3} name="content" value={form.content} onChange={change} placeholder="Lesson notes / content" aria-label="Lesson content" />
            </Col>
          </Row>
          <div className="text-end mt-3">
            <Button type="submit" disabled={busy}>{busy ? 'Saving...' : 'Add lesson'}</Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}
