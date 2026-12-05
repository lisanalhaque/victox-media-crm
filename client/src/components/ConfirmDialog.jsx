import Modal from './Modal';

/** "Are you sure?" dialog used before any delete. */
export default function ConfirmDialog({
  isOpen,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} size="small">
      <p>{message}</p>
      <div className="form-actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel} disabled={isProcessing}>
          Cancel
        </button>
        <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={isProcessing}>
          {isProcessing ? 'Please wait...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
