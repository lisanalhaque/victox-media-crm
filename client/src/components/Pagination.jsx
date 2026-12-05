import Icon from './Icon';
import '../styles/components/Pagination.css';

/** Previous / Next pager with a "Page x of y" summary. Hidden when there is one page. */
export default function Pagination({ page, pages, total, onPageChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__summary">
        Page {page} of {pages} <span className="pagination__total">({total} records)</span>
      </p>
      <div className="pagination__buttons">
        <button
          type="button"
          className="btn btn--secondary btn--small"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          <Icon name="chevronLeft" size={16} /> Previous
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--small"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
        >
          Next <Icon name="chevronRight" size={16} />
        </button>
      </div>
    </nav>
  );
}
