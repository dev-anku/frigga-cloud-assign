import { AlertTriangle, CalendarClock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn.js';
import { describeFollowUp } from '../../lib/format.js';

export function FollowUpList({ overdue = [], upcoming = [], onOpen }) {
  const items = [
    ...overdue.map((application) => ({ ...application, kind: 'overdue' })),
    ...upcoming.map((application) => ({ ...application, kind: 'upcoming' })),
  ];
  const visible = items.slice(0, 5);

  if (items.length === 0) {
    return (
      <div className="rounded-panel border border-line bg-surface px-4 py-6 text-center">
        <p className="text-body text-muted">Nothing needs your attention right now.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-panel border border-line bg-surface">
      <ul className="divide-y divide-line">
        {visible.map((application) => {
          const isOverdue = application.kind === 'overdue';
          const Icon = isOverdue ? AlertTriangle : CalendarClock;

          return (
            <li key={`${application.kind}-${application._id}`}>
              <button
                type="button"
                onClick={() => onOpen(application._id)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-paper"
              >
                <Icon
                  className={cn('h-4 w-4 shrink-0', isOverdue ? 'text-danger' : 'text-muted')}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">{application.company}</span>
                  <span
                    className={cn(
                      'block truncate text-meta',
                      isOverdue ? 'text-danger' : 'text-muted',
                    )}
                  >
                    {application.role} · {describeFollowUp(application.followUpDate)}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
      {items.length > visible.length && (
        <div className="border-t border-line px-4 py-3 text-right">
          <Link to="/applications" className="text-label font-medium text-pine hover:underline">
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
