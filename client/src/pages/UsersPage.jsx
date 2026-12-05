import { useCallback, useState } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import UserForm from '../components/UserForm';
import Icon from '../components/Icon';
import useFetch from '../hooks/useFetch';
import { useToast } from '../context/ToastContext';
import { userApi } from '../services/api';
import { formatDate } from '../utils/formatters';
import '../styles/pages/UsersPage.css';

const USER_COLUMNS = [
  {
    key: 'name',
    header: 'Name',
    render: (user) => (
      <>
        <span className="data-table__primary">{user.name}</span>
        <span className="data-table__secondary">{user.email}</span>
      </>
    ),
  },
  {
    key: 'role',
    header: 'Role',
    render: (user) => (
      <span className={`role-tag role-tag--${user.role}`}>
        {user.role === 'admin' ? 'Admin' : 'Executive'}
      </span>
    ),
  },
  { key: 'assignedLeads', header: 'Assigned leads' },
  { key: 'createdAt', header: 'Joined', render: (user) => formatDate(user.createdAt) },
];

/** Admin-only: list team members and add new executives. */
export default function UsersPage() {
  const { showToast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchUsers = useCallback(() => userApi.list(), []);
  const { data, loading, error, refetch } = useFetch(fetchUsers);

  const handleSave = async (values) => {
    await userApi.create(values);
    showToast(`Executive ${values.name} created.`);
    setIsFormOpen(false);
    refetch();
  };

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-header__title">Team</h1>
          <p className="page-header__subtitle">Admins and marketing executives who can use the CRM.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setIsFormOpen(true)}>
          <Icon name="userPlus" size={18} /> Add executive
        </button>
      </header>

      <DataTable
        caption="Team members"
        columns={USER_COLUMNS}
        rows={data?.data}
        loading={loading}
        error={error}
        emptyMessage="No users yet."
      />

      <Modal isOpen={isFormOpen} title="Add marketing executive" onClose={() => setIsFormOpen(false)}>
        <UserForm onSave={handleSave} onCancel={() => setIsFormOpen(false)} />
      </Modal>
    </>
  );
}
