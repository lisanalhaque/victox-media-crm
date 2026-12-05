import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LeadUpdateForm from '../components/LeadUpdateForm';
import ConvertLeadForm from '../components/ConvertLeadForm';
import Icon from '../components/Icon';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { leadApi, userApi } from '../services/api';
import { formatDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/apiErrors';
import '../styles/pages/LeadDetailPage.css';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchLead = useCallback(() => leadApi.get(id), [id]);
  const { data, loading, error, refetch } = useFetch(fetchLead);

  // Only admins need the executive list (for the assign dropdown)
  const fetchExecutives = useCallback(
    () => (isAdmin ? userApi.list({ role: 'executive' }) : Promise.resolve({ data: [] })),
    [isAdmin]
  );
  const { data: executivesResponse } = useFetch(fetchExecutives);

  const lead = data?.data;

  const handleConverted = () => {
    setIsConvertOpen(false);
    showToast('Lead converted to client.');
    navigate('/app/clients');
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await leadApi.remove(id);
      showToast('Lead deleted.');
      navigate('/app/leads', { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      setIsDeleting(false);
    }
  };

  if (loading && !lead) return <Loader label="Loading lead..." />;

  if (error) {
    return (
      <div className="data-table__message data-table__message--error" role="alert">
        <p>{error}</p>
        <Link to="/app/leads" className="btn btn--secondary btn--small lead-detail__back-error">
          Back to leads
        </Link>
      </div>
    );
  }

  return (
    <>
      <Link to="/app/leads" className="lead-detail__back">
        <Icon name="arrowLeft" size={16} /> All leads
      </Link>

      <header className="page-header">
        <div>
          <h1 className="page-header__title">{lead.name}</h1>
          <p className="page-header__subtitle">
            Enquiry received {formatDate(lead.createdAt)} &middot; <StatusBadge status={lead.status} />
          </p>
        </div>
        {isAdmin && (
          <div className="lead-detail__actions">
            <button type="button" className="btn btn--dark" onClick={() => setIsConvertOpen(true)}>
              <Icon name="clients" size={18} /> Convert to client
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => setIsDeleteOpen(true)}>
              <Icon name="trash" size={18} /> Delete
            </button>
          </div>
        )}
      </header>

      <div className="lead-detail__grid">
        <section className="card" aria-labelledby="lead-info-title">
          <h2 className="card__title" id="lead-info-title">
            Enquiry details
          </h2>
          <dl className="lead-detail__list">
            <div className="lead-detail__row">
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
              </dd>
            </div>
            <div className="lead-detail__row">
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${lead.phone.replace(/\s/g, '')}`}>{lead.phone}</a>
              </dd>
            </div>
            <div className="lead-detail__row">
              <dt>Service</dt>
              <dd>{lead.serviceInterested}</dd>
            </div>
            <div className="lead-detail__row">
              <dt>Assigned to</dt>
              <dd>{lead.assignedTo?.name || 'Unassigned'}</dd>
            </div>
            <div className="lead-detail__row lead-detail__row--stacked">
              <dt>Message</dt>
              <dd>{lead.message || 'No message provided.'}</dd>
            </div>
          </dl>
        </section>

        <section className="card" aria-labelledby="lead-update-title">
          <h2 className="card__title" id="lead-update-title">
            Update lead
          </h2>
          {/* key: remount the form with fresh values after every save */}
          <LeadUpdateForm
            key={lead.updatedAt}
            lead={lead}
            executives={executivesResponse?.data || []}
            canAssign={isAdmin}
            onUpdated={refetch}
          />
        </section>
      </div>

      <Modal isOpen={isConvertOpen} title="Convert lead to client" onClose={() => setIsConvertOpen(false)}>
        <ConvertLeadForm lead={lead} onConverted={handleConverted} onCancel={() => setIsConvertOpen(false)} />
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete lead?"
        message={`This permanently removes ${lead.name}'s enquiry.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </>
  );
}
