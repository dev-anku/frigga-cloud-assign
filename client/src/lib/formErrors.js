export function applyServerErrors(error, setError, setFormError) {
  const fieldErrors = error?.errors ?? [];
  let mapped = false;

  for (const { field, message } of fieldErrors) {
    if (field) {
      setError(field, { type: 'server', message });
      mapped = true;
    }
  }

  if (!mapped) {
    setFormError(error?.message ?? 'Something went wrong. Try again.');
  }
}
