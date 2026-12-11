import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ApplicationsPage } from '../../pages/ApplicationsPage.jsx';
import { renderWithProviders } from '../../test/render.jsx';
import { RequestError } from '../../api/client.js';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from '../../api/applications.js';

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('../../api/applications.js', () => ({
  listApplications: vi.fn(),
  getApplication: vi.fn(),
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  updateApplicationStatus: vi.fn(),
  deleteApplication: vi.fn(),
}));

const application = {
  _id: 'app-1',
  company: 'Razorpay',
  role: 'Frontend Intern',
  status: 'applied',
  statusHistory: [
    { status: 'wishlist', changedAt: '2026-12-01T00:00:00.000Z', note: 'Application created' },
    { status: 'applied', changedAt: '2026-12-02T00:00:00.000Z' },
  ],
  appliedDate: '2026-12-02T00:00:00.000Z',
  followUpDate: null,
  location: 'Remote',
  jobLink: 'https://example.com/job',
  salaryMin: 40000,
  salaryMax: 60000,
  notes: 'Referred by a friend.',
};

const listResult = {
  applications: [application],
  meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
};

function renderPage(route = '/applications') {
  return renderWithProviders(<ApplicationsPage />, { route });
}

function SearchNavigationHarness() {
  const navigate = useNavigate();

  return (
    <>
      <button type="button" onClick={() => navigate('/applications?search=zoho')}>
        Open Zoho search
      </button>
      <button type="button" onClick={() => navigate(-1)}>
        Go back
      </button>
      <ApplicationsPage />
    </>
  );
}

beforeEach(() => {
  listApplications.mockResolvedValue(listResult);
  getApplication.mockResolvedValue(application);
  createApplication.mockResolvedValue({ ...application, _id: 'app-2' });
  updateApplication.mockResolvedValue({ ...application, role: 'Senior Frontend Intern' });
  updateApplicationStatus.mockResolvedValue({ ...application, status: 'interview' });
  deleteApplication.mockResolvedValue();
});

describe('ApplicationsPage list', () => {
  it('lists applications with company and role', async () => {
    renderPage();

    expect(await screen.findAllByText('Razorpay')).not.toHaveLength(0);
    expect(screen.getAllByText('Frontend Intern')).not.toHaveLength(0);
  });

  it('shows the first-use empty state', async () => {
    listApplications.mockResolvedValue({
      applications: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });

    renderPage();

    expect(await screen.findByText('No applications yet.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /add application/i }).length).toBeGreaterThan(0);
  });

  it('shows a clear-filters empty state when a filter has no matches', async () => {
    listApplications.mockResolvedValue({
      applications: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });

    renderPage('/applications?status=offer');

    expect(await screen.findByText('No applications match these filters.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Clear filters' }).length).toBeGreaterThan(0);
  });

  it('debounces search into the request', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({
      applications: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });

    renderPage();
    await screen.findByText('No applications yet.');

    await user.type(screen.getByLabelText('Search applications'), 'zoho');

    await waitFor(
      () => {
        expect(listApplications).toHaveBeenLastCalledWith(
          expect.objectContaining({ search: 'zoho', page: 1 }),
        );
      },
      { timeout: 2500 },
    );
  });

  it('keeps the search box in sync when the URL changes', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SearchNavigationHarness />, { route: '/applications' });

    await screen.findAllByText('Razorpay');
    const searchInput = screen.getByLabelText('Search applications');

    await user.click(screen.getByRole('button', { name: 'Open Zoho search' }));
    await waitFor(() => expect(searchInput).toHaveValue('zoho'));

    await user.click(screen.getByRole('button', { name: 'Go back' }));
    await waitFor(() => expect(searchInput).toHaveValue(''));
  });

  it('filters by status and resets the page', async () => {
    const user = userEvent.setup();
    renderPage('/applications?page=2');

    await screen.findAllByText('Razorpay');
    await user.selectOptions(screen.getByLabelText('Status'), 'interview');

    await waitFor(() => {
      expect(listApplications).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: 'interview', page: 1 }),
      );
    });
  });

  it('moves between pages', async () => {
    const user = userEvent.setup();
    listApplications.mockResolvedValue({
      applications: [application],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3 },
    });

    renderPage();
    await screen.findAllByText('Razorpay');
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await waitFor(() => {
      expect(listApplications).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    });
  });
});

describe('ApplicationsPage mutations', () => {
  it('changes status from the list status menu', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    const table = screen.getByRole('table');
    await user.click(
      within(table).getByRole('button', {
        name: 'Change status. Current status: Applied',
      }),
    );

    expect(screen.getByRole('menu', { name: 'Change application status' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Move to Wishlist' })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Mark as rejected' })).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: 'Move to Interview' }));

    await waitFor(() => {
      expect(updateApplicationStatus).toHaveBeenCalledWith('app-1', { status: 'interview' });
    });
    expect(toast.success).toHaveBeenCalledWith('Status changed to Interview');
  });

  it('opens the create form from a new=1 link', async () => {
    renderPage('/applications?new=1');

    expect(await screen.findByRole('dialog', { name: 'Add application' })).toBeInTheDocument();
  });

  it('creates an application from the form', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(screen.getAllByRole('button', { name: /add application/i })[0]);

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Company'), 'Zoho');
    await user.type(within(dialog).getByLabelText('Role'), 'SDE Intern');
    await user.click(within(dialog).getByRole('button', { name: 'Add application' }));

    await waitFor(() => {
      expect(createApplication).toHaveBeenCalledWith(
        expect.objectContaining({ company: 'Zoho', role: 'SDE Intern', status: 'applied' }),
        expect.anything(),
      );
    });
    expect(toast.success).toHaveBeenCalledWith('Application added');
  });

  it('validates required form fields', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(screen.getAllByRole('button', { name: /add application/i })[0]);

    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Add application' }));

    expect(await within(dialog).findByText('Enter the company name.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter the role.')).toBeInTheDocument();
    expect(createApplication).not.toHaveBeenCalled();
  });
});

describe('ApplicationsPage details drawer', () => {
  it('opens the drawer with details and status history', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(within(screen.getByRole('table')).getByText('Razorpay'));

    const drawer = await screen.findByRole('dialog');
    await waitFor(() => expect(getApplication).toHaveBeenCalledWith('app-1'));

    expect(within(drawer).getByText('Frontend Intern')).toBeInTheDocument();
    expect(within(drawer).getByText(/Moved to Applied/)).toBeInTheDocument();
    expect(within(drawer).getByText('Referred by a friend.')).toBeInTheDocument();
  });

  it('confirms before deleting an application', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(within(screen.getByRole('table')).getByText('Razorpay'));

    const drawer = await screen.findByRole('dialog');
    await within(drawer).findByText('Frontend Intern');
    await user.click(within(drawer).getByRole('button', { name: 'Delete' }));

    const confirm = await screen.findByRole('dialog', { name: 'Delete application' });
    expect(within(confirm).getByText(/Delete the Razorpay application/)).toBeInTheDocument();

    await user.click(within(confirm).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(deleteApplication).toHaveBeenCalledWith('app-1', expect.anything()));
    expect(toast.success).toHaveBeenCalledWith('Application deleted');
  });

  it('shows a not-found message for a missing application', async () => {
    getApplication.mockRejectedValue(new RequestError('Application not found', { status: 404 }));

    renderPage('/applications?view=missing');

    const drawer = await screen.findByRole('dialog');
    expect(await within(drawer).findByText(/doesn't exist or was deleted/i)).toBeInTheDocument();
  });

  it('changes status from the drawer', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(within(screen.getByRole('table')).getByText('Razorpay'));

    const drawer = await screen.findByRole('dialog');
    await within(drawer).findByText('Frontend Intern');
    await user.click(within(drawer).getByRole('button', { name: 'Move to Interview' }));

    await waitFor(() => {
      expect(updateApplicationStatus).toHaveBeenCalledWith('app-1', { status: 'interview' });
    });
    expect(toast.success).toHaveBeenCalledWith('Status changed to Interview');
  });

  it('edits an application from the drawer', async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findAllByText('Razorpay');
    await user.click(within(screen.getByRole('table')).getByText('Razorpay'));

    const drawer = await screen.findByRole('dialog');
    await within(drawer).findByText('Frontend Intern');
    await user.click(within(drawer).getByRole('button', { name: 'Edit' }));

    const form = await screen.findByRole('dialog', { name: 'Edit application' });
    const roleInput = within(form).getByLabelText('Role');
    expect(roleInput).toHaveValue('Frontend Intern');

    await user.clear(roleInput);
    await user.type(roleInput, 'Senior Frontend Intern');
    await user.click(within(form).getByText('More details'));
    await user.clear(within(form).getByLabelText('Location'));
    await user.click(within(form).getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(updateApplication).toHaveBeenCalledWith(
        'app-1',
        expect.objectContaining({ role: 'Senior Frontend Intern', location: null }),
      );
    });
    expect(toast.success).toHaveBeenCalledWith('Changes saved');
  });
});
