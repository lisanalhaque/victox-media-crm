import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS } from '../constants';
import '../styles/components/ChartCard.css';

/** Bar chart: how many leads sit in each status. */
export default function LeadStatusChart({ data }) {
  const summary = data.map((item) => `${item.status}: ${item.count}`).join(', ');

  return (
    <figure className="chart-card">
      <figcaption className="chart-card__title">Leads by status</figcaption>
      {/* Screen readers get the numbers as text instead of the SVG */}
      <p className="visually-hidden">{summary}</p>
      <div className="chart-card__canvas" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis dataKey="status" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip cursor={{ fill: 'rgba(11, 27, 63, 0.05)' }} />
            <Bar dataKey="count" name="Leads" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {data.map((item) => (
                <Cell key={item.status} fill={CHART_COLORS.status[item.status]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
