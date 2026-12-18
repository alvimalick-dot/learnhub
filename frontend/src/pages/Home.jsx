import { useEffect, useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import { useAuth } from '../context/AuthContext';
import { getCourses } from '../services/courseService';
import { dashboardPath, getErrorMessage } from '../utils/helpers';

const FEATURES = [
  { icon: '🎓', title: 'Learn from experts', text: 'Courses built by experienced instructors, organised into short practical lessons.' },
  { icon: '📈', title: 'Track your progress', text: 'Mark lessons as complete and watch your progress grow on your dashboard.' },
  { icon: '🛠️', title: 'Teach your own course', text: 'Instructors can create courses, upload lessons and see who enrolled.' },
];

export default function Home() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCourses()
      .then((data) => setCourses(data.slice(0, 3)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero text-white">
        <Container className="py-5">
          <Row className="align-items-center py-lg-4">
            <Col lg={7}>
              <span className="badge rounded-pill bg-white text-primary mb-3 px-3 py-2">Learning management system</span>
              <h1 className="display-5 fw-bold mb-3">Learn new skills. Teach what you know.</h1>
              <p className="lead opacity-75 mb-4">
                LearnHub connects students and instructors. Browse courses, enroll in a click and track your progress, all in one place.
              </p>
              <div className="d-flex gap-2 flex-wrap">
                <Button as={Link} to="/courses" size="lg" variant="light" className="text-primary fw-semibold">Browse courses</Button>
                {user ? (
                  <Button as={Link} to={dashboardPath(user.role)} size="lg" variant="outline-light">Go to my dashboard</Button>
                ) : (
                  <Button as={Link} to="/register" size="lg" variant="outline-light">Create free account</Button>
                )}
              </div>
            </Col>
            <Col lg={5} className="d-none d-lg-block">
              <div className="hero-card shadow-lg">
                <div className="fw-semibold mb-3">Your learning this week</div>
                {['React from Zero to Hero', 'Node.js & Express REST APIs', 'MongoDB for Developers'].map((t, i) => (
                  <div key={t} className="mb-3">
                    <div className="d-flex justify-content-between small mb-1"><span>{t}</span><span>{[75, 50, 25][i]}%</span></div>
                    <div className="progress" style={{ height: 8 }}>
                      <div className="progress-bar" style={{ width: `${[75, 50, 25][i]}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        <Row className="g-4 mb-5">
          {FEATURES.map((f) => (
            <Col md={4} key={f.title}>
              <div className="feature p-4 h-100 rounded-4 bg-white shadow-sm">
                <div className="fs-2 mb-2">{f.icon}</div>
                <h5 className="fw-bold">{f.title}</h5>
                <p className="text-muted mb-0">{f.text}</p>
              </div>
            </Col>
          ))}
        </Row>

        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <h2 className="fw-bold mb-0">Latest courses</h2>
            <p className="text-muted mb-0">Fresh from our instructors</p>
          </div>
          <Link to="/courses">View all →</Link>
        </div>
        <AlertMessage message={error} />
        {loading ? (
          <Loader />
        ) : (
          <Row className="g-4">
            {courses.map((c) => (
              <Col md={6} lg={4} key={c._id}><CourseCard course={c} /></Col>
            ))}
          </Row>
        )}
      </Container>
    </>
  );
}
