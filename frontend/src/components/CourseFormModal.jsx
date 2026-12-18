import { useEffect, useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import AlertMessage from './AlertMessage';
import { CATEGORIES, LEVELS, getErrorMessage } from '../utils/helpers';
import { createCourse, updateCourse } from '../services/courseService';

const EMPTY = { title: '', description: '', category: 'Web Development', level: 'Beginner', price: '' };

// Validates the form on the client before calling the API
const validate = (f) => {
  const errors = {};
  if (f.title.trim().length < 3) errors.title = 'Title must be at least 3 characters';
  if (f.description.trim().length < 10) errors.description = 'Description must be at least 10 characters';
  if (f.price === '' || Number.isNaN(Number(f.price))) errors.price = 'Price is required';
  else if (Number(f.price) < 0) errors.price = 'Price cannot be negative';
  return errors;
};

/** Create a course (course = null) or edit an existing course. */
export default function CourseFormModal({ show, course, onHide, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(course ? { title: course.title, description: course.description, category: course.category, level: course.level, price: course.price } : EMPTY);
      setErrors({});
      setServerError('');
    }
  }, [show, course]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setSaving(true);
    setServerError('');
    try {
      const data = { ...form, price: Number(form.price) };
      const saved = course ? await updateCourse(course._id, data) : await createCourse(data);
      onSaved(saved, course ? 'updated' : 'created');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Form noValidate onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{course ? 'Edit course' : 'Create a new course'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <AlertMessage message={serverError} />
          <Form.Group className="mb-3" controlId="course-title">
            <Form.Label>Title</Form.Label>
            <Form.Control name="title" value={form.title} onChange={change} isInvalid={!!errors.title} placeholder="e.g. Introduction to React" />
            <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3" controlId="course-description">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={3} name="description" value={form.description} onChange={change} isInvalid={!!errors.description} placeholder="What will students learn?" />
            <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
          </Form.Group>
          <Row>
            <Col md={5}>
              <Form.Group className="mb-3" controlId="course-category">
                <Form.Label>Category</Form.Label>
                <Form.Select name="category" value={form.category} onChange={change}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3" controlId="course-level">
                <Form.Label>Level</Form.Label>
                <Form.Select name="level" value={form.level} onChange={change}>
                  {LEVELS.map((l) => <option key={l}>{l}</option>)}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3" controlId="course-price">
                <Form.Label>Price (USD)</Form.Label>
                <Form.Control type="number" min="0" step="1" name="price" value={form.price} onChange={change} isInvalid={!!errors.price} placeholder="0 = free" />
                <Form.Control.Feedback type="invalid">{errors.price}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : course ? 'Save changes' : 'Create course'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
