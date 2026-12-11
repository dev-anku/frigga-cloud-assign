export function friendlyErrorMessage(error, fallback) {
  if (!error) {
    return fallback;
  }

  if (typeof error.status === 'number') {
    if (error.status === 0) {
      return "Couldn't reach the server. Check your connection and try again.";
    }

    if (error.status >= 500) {
      return 'The server hit a problem. Try again in a moment.';
    }
  }

  return error.message || fallback;
}
