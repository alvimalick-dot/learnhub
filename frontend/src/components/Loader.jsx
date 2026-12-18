import { Spinner } from 'react-bootstrap';

export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="text-center py-5 text-muted" role="status">
      <Spinner animation="border" variant="primary" className="mb-2" />
      <div>{text}</div>
    </div>
  );
}
