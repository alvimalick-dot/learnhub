import { useState } from 'react';
import { Button, Card, Container, Form } from 'react-bootstrap';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import { useAuth } from '../context/AuthContext';
import { dashboardPath, getErrorMessage } from '../utils/helpers';

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address';
  if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
  if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
  return e;
};

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    setError('');
    try {
      const { name, email, password, role } = form;
      const u = await register({ name, email, password, role });
      navigate(dashboardPath(u.role), { replace: true, state: { welcome: true } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container className="py-5 auth-wrap">
      <Card className="border-0 shadow-sm mx-auto" style={{ maxWidth: 480 }}>
        <Card.Body className="p-4 p-md-5">
          <h2 className="fw-bold text-center">Create your account</h2>
          <p className="text-muted text-center mb-4">Join LearnHub as a student or an instructor</p>
          <AlertMessage message={error} onClose={() => setError('')} />
          <Form noValidate onSubmit={submit}>
            <Form.Group className="mb-3" controlId="reg-name">
              <Form.Label>Full name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={change} isInvalid={!!errors.name} placeholder="Your name" />
              <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="reg-email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={change} isInvalid={!!errors.email} placeholder="you@example.com" />
              <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="reg-password">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={change} isInvalid={!!errors.password} placeholder="At least 6 characters" />
              <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-3" controlId="reg-confirm">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control type="password" name="confirm" value={form.confirm} onChange={change} isInvalid={!!errors.confirm} />
              <Form.Control.Feedback type="invalid">{errors.confirm}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>I want to</Form.Label>
              <div className="d-flex gap-3">
                <Form.Check type="radio" id="role-student" name="role" value="student" label="Learn (Student)" checked={form.role === 'student'} onChange={change} />
                <Form.Check type="radio" id="role-instructor" name="role" value="instructor" label="Teach (Instructor)" checked={form.role === 'instructor'} onChange={change} />
              </div>
            </Form.Group>
            <Button type="submit" className="w-100" size="lg" disabled={busy}>{busy ? 'Creating account...' : 'Sign up'}</Button>
          </Form>
          <p className="text-center mt-4 mb-0 small">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}
