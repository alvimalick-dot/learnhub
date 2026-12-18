import { Button, Modal } from 'react-bootstrap';

export default function ConfirmModal({ show, title, body, confirmText = 'Delete', onConfirm, onCancel, busy }) {
  return (
    <Modal show={show} onHide={onCancel} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{body}</Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working...' : confirmText}</Button>
      </Modal.Footer>
    </Modal>
  );
}
