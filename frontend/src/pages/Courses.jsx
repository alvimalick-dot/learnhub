import { useEffect, useState } from 'react';
import { Button, Col, Container, Form, InputGroup, Row } from 'react-bootstrap';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import { getCourses } from '../services/courseService';
import { CATEGORIES, getErrorMessage } from '../utils/helpers';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Re-fetch from the backend whenever the search text or category changes
  useEffect(() => {
    setLoading(true);
    setError('');
    getCourses({ search: query || undefined, category })
      .then(setCourses)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [query, category]);

  const submit = (e) => {
    e.preventDefault();
    setQuery(search.trim());
  };

  return (
    <Container className="py-5">
      <h1 className="fw-bold">All courses</h1>
      <p className="text-muted">Find the right course and start learning today.</p>

      <Form onSubmit={submit} className="mb-3">
        <InputGroup>
          <Form.Control placeholder="Search courses by title..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search courses" />
          <Button type="submit">Search</Button>
        </InputGroup>
      </Form>

      <div className="d-flex flex-wrap gap-2 mb-4">
        {['All', ...CATEGORIES].map((c) => (
          <Button key={c} size="sm" variant={category === c ? 'primary' : 'outline-secondary'} className="rounded-pill" onClick={() => setCategory(c)}>
            {c}
          </Button>
        ))}
      </div>

      <AlertMessage message={error} />
      {loading ? (
        <Loader text="Loading courses..." />
      ) : courses.length === 0 ? (
        <div className="text-center text-muted py-5">
          <div className="fs-1">🔍</div>
          No courses match your search.
        </div>
      ) : (
        <>
          <p className="small text-muted">{courses.length} course{courses.length === 1 ? '' : 's'} found</p>
          <Row className="g-4">
            {courses.map((course) => (
              <Col sm={6} lg={4} key={course._id}>
                <CourseCard course={course} />
              </Col>
            ))}
          </Row>
        </>
      )}
    </Container>
  );
}
