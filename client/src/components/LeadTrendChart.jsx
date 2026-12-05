import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS } from '../constants';
import '../styles/components/ChartCard.css';

/** Line chart: new leads per month for the last 6 months. */
export default function LeadTrendChart({ data }) {
  const summary = data.map((item) => `${item.month}: ${item.leads}`).join(', ');

  return (
    <figure className="chart-card">
      <figcaption className="chart-card__title">Leads per month (last 6 months)</figcaption>
      <p className="visually-hidden">{summary}</p>
      <div className="chart-card__canvas" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={CHART_COLORS.grid} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="leads"
              name="Leads"
              stroke={CHART_COLORS.accent}
              strokeWidth={3}
              dot={{ r: 4, fill: CHART_COLORS.navy }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
