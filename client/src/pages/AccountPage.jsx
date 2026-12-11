import { PageHeader } from '../components/layout/PageHeader.jsx';
import { Button } from '../components/ui/Button.jsx';
import { useAuth } from '../context/auth-context.js';
import { getInitials } from '../lib/initials.js';

function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
}

export function AccountPage() {
  const { user, logout } = useAuth();

  return (
    <div>
      <PageHeader title="Account" description="Your JobTrail profile." />

      <section className="max-w-xl rounded-panel border border-line bg-surface p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine/10 text-section font-semibold text-pine">
            {getInitials(user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-section text-ink">{user?.name}</p>
            <p className="truncate text-body text-muted">{user?.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-meta text-muted">Email</dt>
            <dd className="mt-1 break-words text-body text-ink">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-meta text-muted">Member since</dt>
            <dd className="mt-1 text-body text-ink">{formatDate(user?.createdAt)}</dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-line pt-6">
          <Button variant="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </section>
    </div>
  );
}
