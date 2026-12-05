import { useCallback, useState } from 'react';
import DataTable from '../components/DataTable';
import Pagination from '../components/Pagination';
import SearchInput from '../components/SearchInput';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import ClientForm from '../components/ClientForm';
import Icon from '../components/Icon';
import useFetch from '../hooks/useFetch';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { clientApi } from '../services/api';
import { PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '../constants';
import { formatDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/apiErrors';

export default function ClientsPage() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  // formState: null = closed, { client: null } = create, { client } = edit
  const [formState, setFormState] = useState(null);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, SEARCH_DEBOUNCE_MS);
  const fetchClients = useCallback(
    () => clientApi.list({ search: debouncedSearch, page, limit: PAGE_SIZE }),
    [debouncedSearch, page]
  );
  const { data, loading, error, refetch } = useFetch(fetchClients);

  const editingClient = formState?.client;

  const handleSave = async (values) => {
    if (editingClient) {
      await clientApi.update(editingClient._id, values);
      showToast('Client updated.');
    } else {
      await clientApi.create(values);
      showToast('Client added.');
    }
    setFormState(null);
    refetch();
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await clientApi.remove(clientToDelete._id);
      showToast('Client deleted.');
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      else refetch();
    } catch (err) {
      // e.g. 409 "This client has 2 campaign(s)..." is shown as an error toast
      showToast(getErrorMessage(err), 'error');
    } finally {
      setIsDeleting(false);
      setClientToDelete(null);
    }
  };

  const columns = [
    {
      key: 'companyName',
      header: 'Company',
      render: (client) => (
        <>
          <span className="data-table__primary">{client.companyName}</span>
          <span className="data-table__secondary">{client.industry || 'Industry not set'}</span>
        </>
      ),
    },
    { key: 'contactPerson', header: 'Contact' },
    {
      key: 'email',
      header: 'Email',
      render: (client) => (
        <a className="data-table__link" href={`mailto:${client.email}`}>
          {client.email}
        </a>
      ),
    },
    { key: 'phone', header: 'Phone' },
    {
      key: 'source',
      header: 'Source',
      render: (client) => (client.convertedFromLead ? 'Converted lead' : 'Added directly'),
    },
    { key: 'createdAt', header: 'Client since', render: (client) => formatDate(client.createdAt) },
    ...(isAdmin
      ? [
          {
            key: 'actions',
            header: 'Actions',
            render: (client) => (
              <div className="data-table__actions">
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => setFormState({ client })}
                >
                  <Icon name="edit" size={18} label={`Edit ${client.companyName}`} />
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => setClientToDelete(client)}
                >
                  <Icon name="trash" size={18} label={`Delete ${client.companyName}`} />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Clients</h1>
          <p className="page-header__subtitle">
            {isAdmin ? 'Businesses we work with.' : 'Businesses we work with (read-only).'}
          </p>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn--primary" onClick={() => setFormState({ client: null })}>
            <Icon name="plus" size={18} /> Add client
          </button>
        )}
      </header>

      <div className="toolbar">
        <SearchInput
          id="client-search"
          label="Search clients"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by company, contact, email or industry"
        />
      </div>

      <DataTable
        caption="Clients"
        columns={columns}
        rows={data?.data}
        loading={loading}
        error={error}
        emptyMessage={search ? 'No clients match your search.' : 'No clients yet.'}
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
        title={editingClient ? 'Edit client' : 'Add client'}
        onClose={() => setFormState(null)}
      >
        <ClientForm initialClient={editingClient} onSave={handleSave} onCancel={() => setFormState(null)} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(clientToDelete)}
        title="Delete client?"
        message={`This permanently removes ${clientToDelete?.companyName}.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setClientToDelete(null)}
      />
    </>
  );
}
