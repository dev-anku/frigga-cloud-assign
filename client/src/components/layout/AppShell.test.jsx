import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { AuthContext } from '../../context/auth-context.js';
import { renderWithProviders } from '../../test/render.jsx';
import { AppShell } from './AppShell.jsx';

const auth = {
  user: { name: 'Ada Lovelace', email: 'ada@example.com' },
  status: 'authenticated',
  logout: vi.fn(),
};

function renderShell() {
  return renderWithProviders(
    <AuthContext.Provider value={auth}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<p>Page content</p>} />
        </Route>
      </Routes>
    </AuthContext.Provider>,
  );
}

describe('AppShell', () => {
  it('offers a keyboard skip link to the main content', () => {
    renderShell();

    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
  });
});
