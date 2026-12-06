import '../styles/components/StatusBadge.css';

export default function StatusBadge({ status }) {
  const modifier = String(status || 'unknown').toLowerCase();
  return <span className={`status-badge status-badge--${modifier}`}>{status}</span>;
}
