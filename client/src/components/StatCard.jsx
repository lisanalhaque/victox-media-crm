import Icon from './Icon';
import '../styles/components/StatCard.css';

/** One number on the dashboard with an icon and a short label. */
export default function StatCard({ label, value, icon, hint }) {
  return (
    <article className="stat-card">
      <div className="stat-card__icon">
        <Icon name={icon} size={22} />
      </div>
      <div>
        <p className="stat-card__label">{label}</p>
        <p className="stat-card__value">{value}</p>
        {hint && <p className="stat-card__hint">{hint}</p>}
      </div>
    </article>
  );
}
