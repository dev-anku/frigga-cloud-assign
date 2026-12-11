import { cn } from '../../lib/cn.js';
import { formatDateOnly } from '../../lib/format.js';

export function ActivityChart({ weeks = [] }) {
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const summary =
    total === 0
      ? `No applications were added in the last ${weeks.length} weeks.`
      : `You added ${total} ${total === 1 ? 'application' : 'applications'} over the last ${weeks.length} weeks.`;

  if (weeks.length === 0) {
    return <p className="text-body text-muted">No activity data yet.</p>;
  }

  return (
    <div>
      <div aria-hidden="true" className="flex items-end gap-1.5 sm:gap-2">
        {weeks.map((week) => (
          <div key={week.weekStart} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <span className="text-meta font-medium tabular-nums text-muted">{week.count}</span>
            <div className="flex h-32 w-full items-end">
              <div
                className={cn(
                  'w-full rounded-t-[4px] transition-colors',
                  week.count === 0 ? 'bg-line' : 'bg-pine/80',
                )}
                style={{
                  height: week.count === 0 ? '2px' : `${Math.max((week.count / max) * 100, 6)}%`,
                }}
              />
            </div>
            <span className="w-full truncate text-center text-meta text-muted">
              {formatDateOnly(week.weekStart)}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-body text-muted">{summary}</p>

      <ul className="sr-only">
        {weeks.map((week) => (
          <li key={week.weekStart}>
            Week of {formatDateOnly(week.weekStart)}: {week.count}{' '}
            {week.count === 1 ? 'application' : 'applications'}
          </li>
        ))}
      </ul>
    </div>
  );
}
