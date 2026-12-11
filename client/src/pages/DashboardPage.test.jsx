import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useSearchParams } from 'react-router-dom';
import { DashboardPage } from './DashboardPage.jsx';
import { renderWithProviders } from '../test/render.jsx';
import { getActivity, getFollowUps, getSummary } from '../api/dashboard.js';

vi.mock('../context/auth-context.js', () => ({
  useAuth: () => ({ user: { name: 'Priya Sharma' } }),
}));

vi.mock('../api/dashboard.js', () => ({
  getSummary: vi.fn(),
  getActivity: vi.fn(),
  getFollowUps: vi.fn(),
}));

function isoDaysFromToday(days) {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + days)).toISOString();
}

function ApplicationsProbe() {
  const [params] = useSearchParams();
  return (
    <>
      <p>status: {params.get('status') ?? 'none'}</p>
      <p>view: {params.get('view') ?? 'none'}</p>
      <p>new: {params.get('new') ?? 'none'}</p>
    </>
  );
}

function renderDashboard() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/applications" element={<ApplicationsProbe />} />
    </Routes>,
  );
}

beforeEach(() => {
  getSummary.mockResolvedValue({
    total: 25,
    byStatus: { wishlist: 4, applied: 12, interview: 3, offer: 1, rejected: 5 },
  });
  getActivity.mockResolvedValue({
    weeks: [
      { weekStart: isoDaysFromToday(-49), count: 2 },
      { weekStart: isoDaysFromToday(-42), count: 0 },
      { weekStart: isoDaysFromToday(-35), count: 1 },
      { weekStart: isoDaysFromToday(-28), count: 3 },
      { weekStart: isoDaysFromToday(-21), count: 0 },
      { weekStart: isoDaysFromToday(-14), count: 0 },
      { weekStart: isoDaysFromToday(-7), count: 1 },
      { weekStart: isoDaysFromToday(0), count: 2 },
    ],
  });
  getFollowUps.mockResolvedValue({
    overdue: [
      {
        _id: 'app-overdue',
        company: 'Freshworks',
        role: 'MERN Intern',
        status: 'applied',
        followUpDate: isoDaysFromToday(-2),
      },
    ],
    upcoming: [
      {
        _id: 'app-upcoming',
        company: 'Razorpay',
        role: 'Frontend Intern',
        status: 'interview',
        followUpDate: isoDaysFromToday(3),
      },
    ],
  });
});

describe('DashboardPage', () => {
  it('renders overview stats, attention items, pipeline data, and activity insights', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: /Priya/ })).toBeInTheDocument();

    const stats = await screen.findByRole('region', { name: 'Application overview' });
    expect(within(stats).getByText('Total applications')).toBeInTheDocument();
    expect(within(stats).getByText('25')).toBeInTheDocument();
    expect(within(stats).getByText('20 active · 5 closed')).toBeInTheDocument();
    expect(within(stats).getByText('1 overdue · 1 upcoming')).toBeInTheDocument();
    expect(within(stats).getByText('1 last week')).toBeInTheDocument();

    const attention = screen.getByRole('region', { name: 'Needs your attention' });
    expect(within(attention).getByText('1 overdue · 1 upcoming')).toBeInTheDocument();
    expect(within(attention).getByText('Freshworks')).toBeInTheDocument();
    expect(within(attention).getByText('Applied')).toBeInTheDocument();
    expect(within(attention).getByText(/Follow-up overdue by 2 days/)).toBeInTheDocument();
    expect(within(attention).getByText('Razorpay')).toBeInTheDocument();
    expect(within(attention).getByText('Interview')).toBeInTheDocument();
    expect(within(attention).getByText(/Follow-up in 3 days/)).toBeInTheDocument();

    expect(screen.getByText('Pipeline overview')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View Interview applications: 3' }),
    ).toBeInTheDocument();

    expect(screen.getByText('You added 9 applications over the last 8 weeks.')).toBeInTheDocument();
    const glance = screen.getByRole('region', { name: 'At a glance' });
    expect(within(glance).getByText('80%')).toBeInTheDocument();
    expect(within(glance).getByText('16%')).toBeInTheDocument();
    expect(within(glance).getByText('4%')).toBeInTheDocument();
  });

  it('navigates to the applications list from a pipeline status', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(await screen.findByRole('link', { name: 'View Interview applications: 3' }));

    expect(await screen.findByText('status: interview')).toBeInTheDocument();
  });

  it('opens the add application flow from the dashboard action', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(await screen.findByRole('button', { name: 'Add application' }));

    expect(await screen.findByText('new: 1')).toBeInTheDocument();
  });

  it('opens a follow-up item in the applications view', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(await screen.findByRole('button', { name: /Freshworks/ }));

    expect(await screen.findByText('view: app-overdue')).toBeInTheDocument();
  });

  it('shows the empty attention state', async () => {
    getFollowUps.mockResolvedValue({ overdue: [], upcoming: [] });

    renderDashboard();

    expect(await screen.findByText('Nothing needs your attention right now.')).toBeInTheDocument();
  });

  it('uses full follow-up totals when the preview list is capped', async () => {
    getFollowUps.mockResolvedValue({
      overdue: Array.from({ length: 10 }, (_, index) => ({
        _id: `overdue-${index}`,
        company: `Overdue ${index}`,
        role: 'Developer',
        status: 'applied',
        followUpDate: isoDaysFromToday(-1),
      })),
      upcoming: [],
      totals: { overdue: 12, upcoming: 0 },
    });

    renderDashboard();

    expect(
      await screen.findByText('You have 12 overdue follow-ups. Start there.'),
    ).toBeInTheDocument();

    const stats = screen.getByRole('region', { name: 'Application overview' });
    expect(within(stats).getByText('12 overdue · 0 upcoming')).toBeInTheDocument();

    const attention = screen.getByRole('region', { name: 'Needs your attention' });
    expect(within(attention).getByText('12 overdue · 0 upcoming')).toBeInTheDocument();
    expect(within(attention).getByText('12')).toBeInTheDocument();
    expect(
      within(attention).getByRole('link', { name: 'View all follow-ups (12)' }),
    ).toBeInTheDocument();
  });

  it('shows a retry state when a section fails', async () => {
    getSummary.mockRejectedValue(new Error('failed'));

    renderDashboard();

    expect(await screen.findByText(/Couldn't load this section/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
