const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatDate = (value) => (value ? dateFormatter.format(new Date(value)) : '-');

export const formatCurrency = (value) => currencyFormatter.format(Number(value) || 0);

/** "2026-12-05T10:00:00Z" -> "2026-12-05" for <input type="date"> */
export const toDateInputValue = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
