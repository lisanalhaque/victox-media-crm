import '../styles/components/StatusBadge.css';

/**
 * Coloured pill for lead and campaign statuses.
 * The colour comes from a BEM modifier, e.g. "status-badge--converted".
 */
export default function StatusBadge({ status }) {
  const modifier = String(status || 'unknown').toLowerCase();
  return <span className={`status-badge status-badge--${modifier}`}>{status}</span>;
}
