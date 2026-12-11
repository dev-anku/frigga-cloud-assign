import { describe, expect, it } from 'vitest';
import { locationPath } from './redirect.js';

describe('locationPath', () => {
  it('falls back to the dashboard without a stored location', () => {
    expect(locationPath(undefined)).toBe('/dashboard');
    expect(locationPath({})).toBe('/dashboard');
  });

  it('preserves the pathname, search, and hash', () => {
    expect(
      locationPath({ pathname: '/applications', search: '?view=app-1', hash: '#history' }),
    ).toBe('/applications?view=app-1#history');
  });

  it('handles a location with only a pathname', () => {
    expect(locationPath({ pathname: '/account' })).toBe('/account');
  });
});
