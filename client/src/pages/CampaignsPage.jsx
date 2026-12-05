import { useCallback, useState } from 'react';
import DataTable from '../components/DataTable';
import Pagination from '../components/Pagination';
import SearchInput from '../components/SearchInput';
import FilterSelect from '../components/FilterSelect';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import CampaignForm from '../components/CampaignForm';
import Icon from '../components/Icon';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { campaignApi, clientApi } from '../services/api';
import { CAMPAIGN_STATUSES, PAGE_SIZE, PLATFORMS, SEARCH_DEBOUNCE_MS } from '../constants';
import { formatCurrency, formatDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/apiErrors';

export default function CampaignsPage() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [platform, setPlatform] = useState('');
  const [page, setPage] = useState(1);
  const [formState, setFormState] = useState(null); // null | { campaign: null | campaign }
  const [clientOptions, setClientOptions] = useState(null); // loaded once, on first form open
  const [campaignToDelete, setCampaignToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);
  const fetchCampaigns = useCallback(
    () => campaignApi.list({ search: debouncedSearch, status, platform, page, limit: PAGE_SIZE }),
    [debouncedSearch, status, platform, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchCampaigns);

  // Returns a setter that also resets to page 1, used by every filter
  const updateFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  // The client dropdown is only needed when the form opens, so fetch it lazily and cache it
  const openForm = async (campaign = null) => {
    if (!clientOptions) {
      try {
        const response = await clientApi.list({ limit: 100 });
        setClientOptions(response.data);
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
        return;
      }
    }
    setFormState({ campaign });
  };

  const editingCampaign = formState?.campaign;

  const handleSave = async (values) => {
    if (editingCampaign) {
      await campaignApi.update(editingCampaign._id, values);
      showToast('Campaign updated.');
    } else {
      await campaignApi.create(values);
      showToast('Campaign created.');
    }
    setFormState(null);
    refetch();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await campaignApi.remove(campaignToDelete._id);
      showToast('Campaign deleted.');
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      else refetch();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
      setCampaignToDelete(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Campaign',
      render: (campaign) => (
        <>
          <span className="data-table__primary">{campaign.name}</span>
          <span className="data-table__secondary">{campaign.client?.companyName || 'Deleted client'}</span>
        </>
      ),
    },
    { key: 'platform', header: 'Platform' },
    { key: 'budget', header: 'Budget', render: (campaign) => formatCurrency(campaign.budget) },
    { key: 'status', header: 'Status', render: (campaign) => <StatusBadge status={campaign.status} /> },
    {
      key: 'dates',
      header: 'Duration',
      render: (campaign) => `${formatDate(campaign.startDate)} - ${formatDate(campaign.endDate)}`,
    },
    { key: 'leadsGenerated', header: 'Leads' },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: 'Actions',
            render: (campaign) => (
              <div className="data-table__actions">
                <button type="button" className="btn btn--ghost btn--icon" onClick={() => openForm(campaign)}>
                  <Icon name="edit" size={18} label={`Edit ${campaign.name}`} />
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => setCampaignToDelete(campaign)}
                >
                  <Icon name="trash" size={18} label={`Delete ${campaign.name}`} />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const hasFilters = search || status || platform;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Campaigns</h1>
          <p className="page-header__subtitle">
            {isAdmin ? 'Every campaign we run for our clients.' : 'Every campaign we run (read-only).'}
          </p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn--primary" onClick={() => openForm()}>
            <Icon name="plus" size={18} /> New campaign
          </button>
        )}
      </header>

      <div className="toolbar">
        <SearchInput
          id="campaign-search"
          label="Search campaigns"
          value={search}
          onChange={updateFilter(setSearch)}
          placeholder="Search by campaign name"
        />
        <FilterSelect
          id="campaign-status-filter"
          label="Filter by status"
          value={status}
          onChange={updateFilter(setStatus)}
          options={CAMPAIGN_STATUSES}
          allLabel="All statuses"
        />
        <FilterSelect
          id="campaign-platform-filter"
          label="Filter by platform"
          value={platform}
          onChange={updateFilter(setPlatform)}
          options={PLATFORMS}
          allLabel="All platforms"
        />
      </div>

      <DataTable
        caption="Campaigns"
        columns={columns}
        rows={data?.data}
        loading={loading}
        error={error}
        emptyMessage={hasFilters ? 'No campaigns match these filters.' : 'No campaigns yet.'}
      />
      {!loading && data && (
        <Pagination
          page={data.pagination.page}
          pages={data.pagination.pages}
          total={data.pagination.total}
          onPageChange={setPage}
        />
      )}

      <Modal
        isOpen={Boolean(formState)}
        title={editingCampaign ? 'Edit campaign' : 'New campaign'}
        onClose={() => setFormState(null)}
      >
        <CampaignForm
          initialCampaign={editingCampaign}
          clients={clientOptions || []}
          onSave={handleSave}
          onCancel={() => setFormState(null)}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(campaignToDelete)}
        title="Delete campaign?"
        message={`This permanently removes "${campaignToDelete?.name}".`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setCampaignToDelete(null)}
      />
    </>
  );
}
