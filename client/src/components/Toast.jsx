import Icon from './Icon';
import '../styles/components/Toast.css';

/**
 * Renders the stack of notifications. State lives in ToastContext;
 * this component only displays it. aria-live makes screen readers announce new toasts.
 */
export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <Icon name={toast.type === 'error' ? 'alert' : 'check'} size={18} />
          <p className="toast__message">{toast.message}</p>
          <button
            type="button"
            className="toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
