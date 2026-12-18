import { useEffect, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Tab, Table, Tabs } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import StatCard from '../components/StatCard';
import ConfirmModal from '../components/ConfirmModal';
import CourseFormModal from '../components/CourseFormModal';
import { useAuth } from '../context/AuthContext';
import { deleteUser, getAnalytics, getUsers, updateUserRole } from '../services/adminService';
import { deleteCourse, getMyTeaching } from '../services/courseService';
import { formatPrice, getErrorMessage } from '../utils/helpers';

const ROLE_COLORS = { admin: 'danger', instructor: 'warning', student: 'info' };

// Simple horizontal bar chart built with Bootstrap utilities (no chart library needed)
function BarList({ items, color = 'primary' }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return items.map((i) => (
    <div key={i.label} className="mb-2">
      <div className="d-flex justify-content-between small"><span>{i.label}</span><span className="fw-semibold">{i.value}</span></div>
      <div className="progress" style={{ height: 10 }}>
        <div className={`progress-bar bg-${color}`} style={{ width: `${(i.value / max) * 100}%` }} />
      </div>
    </div>
  ));
}

export default function AdminDashboard() {
  const { user: me } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [confirm, setConfirm] = useState(null); // { type: 'user'|'course', item }
  const [editCourse, setEditCourse] = useState(undefined);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [a, u, c] = await Promise.all([getAnalytics(), getUsers(), getMyTeaching()]);
      setAnalytics(a);
      setUsers(u);
      setCourses(c);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (u, role) => {
    try {
      const updated = await updateUserRole(u._id, role);
      setUsers(users.map((x) => (x._id === u._id ? updated : x)));
      setSuccess(`${u.name} is now ${role}`);
      setAnalytics(await getAnalytics());
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const doDelete = async () => {
    setBusy(true);
    try {
      if (confirm.type === 'user') await deleteUser(confirm.item._id);
      else await deleteCourse(confirm.item._id);
      setSuccess(`${confirm.type === 'user' ? 'User' : 'Course'} "${confirm.item.name || confirm.item.title}" deleted`);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  if (loading) return <Loader text="Loading admin data..." />;

  return (
    <Container className="py-5">
      <Badge bg="danger" className="mb-2">Admin dashboard</Badge>
      <h1 className="fw-bold">Platform overview</h1>
      <p className="text-muted">Manage users and courses and follow platform analytics.</p>

      <AlertMessage variant="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage message={error} onClose={() => setError('')} />

      {analytics && (
        <Row className="g-3 mb-4">
          <Col sm={6} lg={3}><StatCard label="Total users" value={analytics.totalUsers} icon="👥" /></Col>
          <Col sm={6} lg={3}><StatCard label="Total courses" value={analytics.totalCourses} icon="📚" color="info" /></Col>
          <Col sm={6} lg={3}><StatCard label="Enrollments" value={analytics.totalEnrollments} icon="📝" color="warning" /></Col>
          <Col sm={6} lg={3}><StatCard label="Revenue" value={`$${analytics.revenue}`} icon="💰" color="success" /></Col>
        </Row>
      )}

      <Tabs defaultActiveKey="analytics" className="mb-3" fill>
        <Tab eventKey="analytics" title="📊 Analytics">
          {analytics && (
            <Row className="g-3">
              <Col lg={4}>
                <Card className="border-0 shadow-sm h-100"><Card.Body>
                  <h6 className="fw-bold mb-3">Users by role</h6>
                  <BarList items={['admin', 'instructor', 'student'].map((r) => ({ label: r[0].toUpperCase() + r.slice(1), value: analytics.usersByRole[r] || 0 }))} color="danger" />
                  <hr />
                  <div className="small text-muted">Average course progress</div>
                  <div className="fs-4 fw-bold">{analytics.averageProgress}%</div>
                </Card.Body></Card>
              </Col>
              <Col lg={4}>
                <Card className="border-0 shadow-sm h-100"><Card.Body>
                  <h6 className="fw-bold mb-3">Courses by category</h6>
                  <BarList items={analytics.coursesByCategory.map((c) => ({ label: c.category, value: c.count }))} color="info" />
                </Card.Body></Card>
              </Col>
              <Col lg={4}>
                <Card className="border-0 shadow-sm h-100"><Card.Body>
                  <h6 className="fw-bold mb-3">Most popular courses</h6>
                  <BarList items={analytics.popularCourses.map((c) => ({ label: c.title, value: c.students }))} color="success" />
                </Card.Body></Card>
              </Col>
            </Row>
          )}
        </Tab>

        <Tab eventKey="users" title={`👥 Users (${users.length})`}>
          <Card className="border-0 shadow-sm"><Card.Body>
            <Table responsive hover className="align-middle mb-0">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="fw-semibold">{u.name} {u._id === me._id && <Badge bg="secondary">you</Badge>}</td>
                    <td>{u.email}</td>
                    <td style={{ width: 160 }}>
                      {u._id === me._id ? (
                        <Badge bg={ROLE_COLORS[u.role]} className="text-capitalize">{u.role}</Badge>
                      ) : (
                        <Form.Select size="sm" value={u.role} onChange={(e) => changeRole(u, e.target.value)} aria-label={`Role of ${u.name}`}>
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </Form.Select>
                      )}
                    </td>
                    <td><small>{new Date(u.createdAt).toLocaleDateString()}</small></td>
                    <td className="text-end">
                      <Button size="sm" variant="outline-danger" disabled={u._id === me._id} onClick={() => setConfirm({ type: 'user', item: u })}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body></Card>
        </Tab>

        <Tab eventKey="courses" title={`📚 Courses (${courses.length})`}>
          <Card className="border-0 shadow-sm"><Card.Body>
            <div className="text-end mb-2"><Button size="sm" onClick={() => setEditCourse(null)}>+ New course</Button></div>
            <Table responsive hover className="align-middle mb-0">
              <thead><tr><th>Title</th><th>Instructor</th><th>Category</th><th>Price</th><th>Students</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td><Link to={`/courses/${c._id}`} className="fw-semibold text-decoration-none">{c.title}</Link></td>
                    <td>{c.instructor?.name}</td>
                    <td><small>{c.category}</small></td>
                    <td>{formatPrice(c.price)}</td>
                    <td>{c.studentCount}</td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" variant="outline-secondary" className="me-1" onClick={() => setEditCourse(c)}>Edit</Button>
                      <Button size="sm" variant="outline-danger" onClick={() => setConfirm({ type: 'course', item: c })}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body></Card>
        </Tab>
      </Tabs>

      <CourseFormModal
        show={editCourse !== undefined}
        course={editCourse}
        onHide={() => setEditCourse(undefined)}
        onSaved={async (c, action) => {
          setEditCourse(undefined);
          setSuccess(`Course "${c.title}" ${action}`);
          await load();
        }}
      />
      <ConfirmModal
        show={Boolean(confirm)}
        title={confirm?.type === 'user' ? 'Delete user?' : 'Delete course?'}
        body={
          confirm?.type === 'user'
            ? `${confirm.item.name} (${confirm.item.email}) will be removed together with their enrollments and any courses they teach.`
            : `"${confirm?.item.title}" and all its enrollments will be removed.`
        }
        busy={busy}
        onConfirm={doDelete}
        onCancel={() => setConfirm(null)}
      />
    </Container>
  );
}
