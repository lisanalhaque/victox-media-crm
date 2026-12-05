import { useEffect, useId, useRef } from 'react';
import Icon from './Icon';
import '../styles/components/Modal.css';

/**
 * Accessible modal built on the native <dialog> element.
 * showModal() gives us focus trapping, Esc-to-close and a backdrop for free.
 */
export default function Modal({ isOpen, title, onClose, children, size = 'medium' }) {
  const dialogRef = useRef(null);
  const titleId = useId(); // unique id even if two modals exist on a page

  // Keep the native dialog in sync with the isOpen prop
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  // Clicking the dark backdrop (the dialog element itself) closes the modal
  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal--${size}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // let React state close it, not the browser
        onClose();
      }}
      onClick={handleBackdropClick}
    >
      {isOpen && (
        <div className="modal__content">
          <header className="modal__header">
            <h2 className="modal__title" id={titleId}>
              {title}
            </h2>
            <button type="button" className="btn btn--ghost btn--icon" onClick={onClose}>
              <Icon name="close" label="Close dialog" />
            </button>
          </header>
          <div className="modal__body">{children}</div>
        </div>
      )}
    </dialog>
  );
}
