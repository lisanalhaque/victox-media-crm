/**
 * Reads ?page and ?limit safely, with sensible bounds,
 * so a bad query string can never request 1,000,000 rows.
 */
function getPagination(query, defaultLimit = 10) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

/** Escapes user text before putting it in a RegExp (prevents regex injection). */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { getPagination, escapeRegex };
