import { AlertTriangle, CalendarClock, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { cn } from '../../lib/cn.js';
import { describeFollowUp, formatDateOnly } from '../../lib/format.js';

function FollowUpGroup({ title, tone, applications, count = applications.length, onOpen }) {
  const Icon = tone === 'overdue' ? AlertTriangle : CalendarClock;

  return (
    <div className="border-b border-line last:border-b-0">
      <h3 className="flex items-center gap-2 px-4 py-2 text-meta font-medium uppercase tracking-wide text-muted">
        {title}
        <span className="rounded-full bg-paper px-1.5 py-0.5 tabular-nums">{count}</span>
      </h3>
      <ul className="divide-y divide-line">
        {applications.map((application) => (
          <li key={`${tone}-${application._id}`}>
            <button
              type="button"
              onClick={() => onOpen(application._id)}
              className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-paper"
            >
              <span
                className={cn(
                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  tone === 'overdue' ? 'bg-danger/10 text-danger' : 'bg-paper text-muted',
                )}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-medium text-ink">{application.company}</span>
                  {application.status && <StatusBadge status={application.status} size="sm" />}
                </span>
                <span className="mt-0.5 block truncate text-meta text-muted">
                  {application.role}
                </span>
                <span
                  className={cn(
                    'mt-1 block text-meta font-medium',
                    tone === 'overdue' ? 'text-danger' : 'text-ink',
                  )}
                >
                  {describeFollowUp(application.followUpDate)}
                  <span className="font-normal text-muted">
                    {' '}
                    · {formatDateOnly(application.followUpDate)}
                  </span>
                </span>
              </span>

              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FollowUpList({
  overdue = [],
  upcoming = [],
  totalOverdue = overdue.length,
  totalUpcoming = upcoming.length,
  onOpen,
}) {
  const total = totalOverdue + totalUpcoming;

  if (total === 0) {
    return (
      <div className="rounded-panel border border-line bg-surface px-5 py-8 text-center">
        <CheckCircle2 className="mx-auto h-6 w-6 text-status-offer" aria-hidden="true" />
        <p className="mt-2 font-medium text-ink">Nothing needs your attention right now.</p>
        <p className="mt-1 text-body text-muted">No follow-ups are due in the next 7 days.</p>
      </div>
    );
  }

  const visibleOverdue = overdue.slice(0, 5);
  const remaining = Math.max(0, 5 - visibleOverdue.length);
  const visibleUpcoming = upcoming.slice(0, remaining);
  const hiddenCount = total - visibleOverdue.length - visibleUpcoming.length;

  return (
    <div className="rounded-panel border border-line bg-surface">
      {visibleOverdue.length > 0 && (
        <FollowUpGroup
          title="Overdue"
          tone="overdue"
          applications={visibleOverdue}
          count={totalOverdue}
          onOpen={onOpen}
        />
      )}
      {visibleUpcoming.length > 0 && (
        <FollowUpGroup
          title="Next 7 days"
          tone="upcoming"
          applications={visibleUpcoming}
          count={totalUpcoming}
          onOpen={onOpen}
        />
      )}
      {hiddenCount > 0 && (
        <div className="border-t border-line px-4 py-3 text-right">
          <Link
            to="/applications?sort=followUpDate"
            className="text-label font-medium text-pine hover:underline"
          >
            View all follow-ups ({total})
          </Link>
        </div>
      )}
    </div>
  );
}
