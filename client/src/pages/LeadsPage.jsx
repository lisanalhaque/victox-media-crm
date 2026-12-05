import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../components/DataTable';
import Pagination from '../components/Pagination';
import SearchInput from '../components/SearchInput';
import FilterSelect from '../components/FilterSelect';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Icon from '../components/Icon';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { leadApi } from '../services/api';
import { LEAD_STATUSES, PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../constants';
import { formatDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/apiErrors';

export default function LeadsPage() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);

  // Re-created (and so re-fetched) only when a filter or the page changes
  const fetchLeads = useCallback(
    () => leadApi.list({ search: debouncedSearch, status, page, limit: PAGE_SIZE }),
    [debouncedSearch, status, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchLeads);

  // Any filter change goes back to page 1
  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };
  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await leadApi.remove(leadToDelete._id);
      showToast('Lead deleted.');
      setLeadToDelete(null);
      // If we removed the last row on this page, step back one page
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      else refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Lead',
      render: (lead) => (
        <>
          <Link className="data-table__link data-table__primary" to={`/app/leads/${lead._id}`}>
            {lead.name}
          </Link>
          <span className="data-table__secondary">{lead.email}</span>
        </>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'serviceInterested', header: 'Service' },
    { key: 'status', header: 'Status', render: (lead) => <StatusBadge status={lead.status} /> },
    ...(isAdmin
      ? [
          {
            key: 'assignedTo',
            header: 'Assigned to',
            render: (lead) => lead.assignedTo?.name || <em>Unassigned</em>,
          },
        ]
      : []),
    { key: 'createdAt', header: 'Received', render: (lead) => formatDate(lead.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (lead) => (
        <div className="data-table__actions">
          <Link to={`/app/leads/${lead._id}`} className="btn btn--ghost btn--small">
            Open
          </Link>
          {isAdmin && (
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={() => setLeadToDelete(lead)}
            >
              <Icon name="trash" size={18} label={`Delete ${lead.name}`} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">{isAdmin ? 'Leads' : 'My Leads'}</h1>
          <p className="page-header__subtitle">
            {isAdmin
              ? 'Every enquiry from the website. Open a lead to assign it.'
              : 'Leads assigned to you. Open one to update its status and notes.'}
          </p>
        </div>
      </header>

      <div className="toolbar">
        <SearchInput
          id="lead-search"
          label="Search leads"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search by name, email or phone"
        />
        <FilterSelect
          id="lead-status-filter"
          label="Filter by status"
          value={status}
          onChange={handleStatusChange}
          options={LEAD_STATUSES}
          allLabel="All statuses"
        />
      </div>

      <DataTable
        caption="Leads"
        columns={columns}
        rows={data?.data}
        loading={loading}
        error={error}
        emptyMessage={search || status ? 'No leads match these filters.' : 'No leads yet.'}
      />
      {!loading && data && (
        <Pagination
          page={data.pagination.page}
          pages={data.pagination.pages}
          total={data.pagination.total}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(leadToDelete)}
        title="Delete lead?"
        message={`This permanently removes ${leadToDelete?.name}'s enquiry.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setLeadToDelete(null)}
      />
    </>
  );
}
