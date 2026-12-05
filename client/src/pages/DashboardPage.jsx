import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import LeadStatusChart from '../components/LeadStatusChart';
import LeadTrendChart from '../components/LeadTrendChart';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { dashboardApi } from '../services/api';
import { formatDate } from '../utils/formatters';
import '../styles/pages/DashboardPage.css';

const RECENT_LEAD_COLUMNS = [
  {
    key: 'name',
    header: 'Lead',
    render: (lead) => (
      <Link className="data-table__link" to={`/app/leads/${lead._id}`}>
        {lead.name}
      </Link>
    ),
  },
  { key: 'serviceInterested', header: 'Service' },
  { key: 'status', header: 'Status', render: (lead) => <StatusBadge status={lead.status} /> },
  { key: 'createdAt', header: 'Received', render: (lead) => formatDate(lead.createdAt) },
];

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  // The fetcher never changes, so the stats load exactly once per visit
  const fetchStats = useCallback(() => dashboardApi.stats(), []);
  const { data, loading, error, refetch } = useFetch(fetchStats);

  const stats = data?.data;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="page-header__subtitle">
            {isAdmin ? 'Agency-wide performance at a glance.' : 'Your assigned leads at a glance.'}
          </p>
        </div>
      </header>

      {loading && <Loader label="Loading dashboard..." />}

      {error && (
        <div className="data-table__message data-table__message--error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn--secondary btn--small dashboard__retry" onClick={refetch}>
            Try again
          </button>
        </div>
      )}

      {stats && !loading && (
        <>
          <section className="dashboard__stats" aria-label="Key numbers">
            <StatCard
              label={isAdmin ? 'Total leads' : 'My leads'}
              value={stats.totals.totalLeads}
              icon="leads"
            />
            <StatCard label="Active campaigns" value={stats.totals.activeCampaigns} icon="campaigns" />
            <StatCard label="Total clients" value={stats.totals.totalClients} icon="clients" />
            <StatCard
              label="Conversion rate"
              value={`${stats.totals.conversionRate}%`}
              icon="percent"
              hint="Converted leads / total leads"
            />
          </section>

          <section className="dashboard__charts" aria-label="Charts">
            <LeadStatusChart data={stats.leadsByStatus} />
            <LeadTrendChart data={stats.leadsPerMonth} />
          </section>

          <section className="card" aria-labelledby="recent-leads-title">
            <div className="dashboard__section-header">
              <h2 className="card__title" id="recent-leads-title">
                Recent leads
              </h2>
              <Link to="/app/leads" className="btn btn--ghost btn--small">
                View all
              </Link>
            </div>
            <DataTable
              caption="Five most recent leads"
              columns={RECENT_LEAD_COLUMNS}
              rows={stats.recentLeads}
              emptyMessage="No leads yet. Enquiries from the website will appear here."
            />
          </section>
        </>
      )}
    </>
  );
}
