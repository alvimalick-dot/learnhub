import { Alert } from 'react-bootstrap';

// Shows success / error feedback. Renders nothing when there is no message (conditional rendering).
export default function AlertMessage({ variant = 'danger', message, onClose, className = '' }) {
  if (!message) return null;
  return (
    <Alert variant={variant} onClose={onClose} dismissible={Boolean(onClose)} className={className} data-testid={`alert-${variant}`}>
      {message}
    </Alert>
  );
}
