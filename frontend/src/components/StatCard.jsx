import { Card } from 'react-bootstrap';

export default function StatCard({ label, value, icon, color = 'primary' }) {
  return (
    <Card className="border-0 shadow-sm h-100 stat-card">
      <Card.Body className="d-flex align-items-center gap-3">
        <div className={`stat-icon bg-${color}-subtle text-${color}`}>{icon}</div>
        <div>
          <div className="text-muted small">{label}</div>
          <div className="fs-4 fw-bold" data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value}</div>
        </div>
      </Card.Body>
    </Card>
  );
}
