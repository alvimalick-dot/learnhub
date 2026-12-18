import { useState } from 'react';
import { Button, Card, Container, Form } from 'react-bootstrap';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AlertMessage from '../components/AlertMessage';
import { useAuth } from '../context/AuthContext';
import { dashboardPath, getErrorMessage } from '../utils/helpers';

const DEMO = [
  { role: 'Admin', email: 'admin@learnhub.com' },
  { role: 'Instructor', email: 'sara@learnhub.com' },
  { role: 'Student', email: 'ali@learnhub.com' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={dashboardPath(user.role)} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) v.email = 'Enter a valid email address';
    if (!form.password) v.password = 'Password is required';
    setErrors(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    setError('');
    try {
      const u = await login(form);
      navigate(location.state?.from || dashboardPath(u.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container className="py-5 auth-wrap">
      <Card className="border-0 shadow-sm mx-auto" style={{ maxWidth: 440 }}>
        <Card.Body className="p-4 p-md-5">
          <h2 className="fw-bold text-center">Welcome back</h2>
          <p className="text-muted text-center mb-4">Log in to continue learning</p>
          <AlertMessage variant="warning" message={location.state?.message} />
          <AlertMessage variant="success" message={location.state?.success} />
          <AlertMessage message={error} onClose={() => setError('')} />
          <Form noValidate onSubmit={submit}>
            <Form.Group className="mb-3" controlId="login-email">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={change} isInvalid={!!errors.email} placeholder="you@example.com" />
              <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
            </Form.Group>
            <Form.Group className="mb-4" controlId="login-password">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={change} isInvalid={!!errors.password} placeholder="Your password" />
              <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
            </Form.Group>
            <Button type="submit" className="w-100" size="lg" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</Button>
          </Form>
          <p className="text-center mt-4 mb-0 small">
            New to LearnHub? <Link to="/register">Create an account</Link>
          </p>
          <div className="demo-box mt-4 small">
            <div className="fw-semibold mb-1">Demo accounts (password: password123)</div>
            {DEMO.map((d) => (
              <button type="button" key={d.email} className="btn btn-link btn-sm p-0 me-3" onClick={() => setForm({ email: d.email, password: 'password123' })}>
                {d.role}
              </button>
            ))}
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
