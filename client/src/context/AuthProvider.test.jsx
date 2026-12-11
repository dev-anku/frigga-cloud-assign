import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getMe } from '../api/auth.js';
import { consumeFlash } from '../lib/flash.js';
import { clearToken, getToken, setToken } from '../lib/token.js';
import { createTestQueryClient, renderWithProviders } from '../test/render.jsx';
import { AuthProvider } from './AuthProvider.jsx';
import { useAuth } from './auth-context.js';

vi.mock('../api/auth.js', () => ({
  getMe: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

const USER = { _id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' };

function SessionProbe() {
  const { status, logout } = useAuth();

  return (
    <div>
      <p>{status}</p>
      <button type="button" onClick={logout}>
        Log out
      </button>
    </div>
  );
}

function renderProvider(queryClient) {
  return renderWithProviders(
    <AuthProvider>
      <SessionProbe />
    </AuthProvider>,
    { queryClient },
  );
}

async function seedAuthenticatedSession(queryClient) {
  setToken('valid-token');
  const view = renderProvider(queryClient);

  expect(await screen.findByText('authenticated')).toBeInTheDocument();
  queryClient.setQueryData(['applications', 'list'], { applications: [{ _id: 'private' }] });

  return view;
}

beforeEach(() => {
  clearToken();
  sessionStorage.clear();
  getMe.mockReset();
  getMe.mockResolvedValue({ user: USER });
});

describe('AuthProvider', () => {
  it('clears cached server data on logout', async () => {
    const user = userEvent.setup();
    const queryClient = createTestQueryClient();
    await seedAuthenticatedSession(queryClient);

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(screen.getByText('unauthenticated')).toBeInTheDocument());
    expect(getToken()).toBeNull();
    expect(queryClient.getQueryData(['applications', 'list'])).toBeUndefined();
  });

  it('clears cached server data when the session expires', async () => {
    const queryClient = createTestQueryClient();
    await seedAuthenticatedSession(queryClient);

    act(() => {
      window.dispatchEvent(new Event('jobtrail:unauthorized'));
    });

    await waitFor(() => expect(screen.getByText('unauthenticated')).toBeInTheDocument());
    expect(queryClient.getQueryData(['applications', 'list'])).toBeUndefined();
    expect(consumeFlash()).toMatch(/session expired/i);
  });
});
