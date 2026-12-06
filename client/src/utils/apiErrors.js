export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (error.request) return 'Cannot reach the server. Check your internet connection.';
  return 'Something went wrong. Please try again.';
}

export function getFieldErrors(error) {
  return error.response?.data?.errors || {};
}
