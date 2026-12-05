import Loader from './Loader';
import '../styles/components/DataTable.css';

/**
 * Generic table used by Leads, Clients, Campaigns, Users and the dashboard.
 *
 * columns: [{ key, header, render?(row) }]  - render lets a page customise a cell
 * The wrapper scrolls sideways on small screens so the page itself never overflows.
 */
export default function DataTable({
  caption,
  columns,
  rows,
  loading = false,
  error = '',
  emptyMessage = 'No records found.',
  getRowKey = (row) => row._id,
}) {
  if (loading) return <Loader label="Loading data..." />;

  if (error) {
    return (
      <p className="data-table__message data-table__message--error" role="alert">
        {error}
      </p>
    );
  }

  if (!rows?.length) return <p className="data-table__message">{emptyMessage}</p>;

  return (
    <div className="data-table" tabIndex={0} role="region" aria-label={caption}>
      <table className="data-table__table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className="data-table__head">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="data-table__row">
              {columns.map((column) => (
                <td key={column.key} className="data-table__cell">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
