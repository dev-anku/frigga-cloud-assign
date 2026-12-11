const DEFAULT_REDIRECT = '/dashboard';

export function locationPath(location, fallback = DEFAULT_REDIRECT) {
  if (!location?.pathname) {
    return fallback;
  }

  return `${location.pathname}${location.search ?? ''}${location.hash ?? ''}`;
}
