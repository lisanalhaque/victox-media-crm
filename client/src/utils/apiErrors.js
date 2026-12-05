/**
 * Turns any Axios error into one human-readable sentence.
 * Order matters: server message > network problem > generic fallback.
 */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (error.request) return 'Cannot reach the server. Check your internet connection.';
  return 'Something went wrong. Please try again.';
}

/** Field-level errors from express-validator, e.g. { email: 'Enter a valid email.' } */
export function getFieldErrors(error) {
  return error.response?.data?.errors || {};
}
