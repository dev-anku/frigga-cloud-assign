import { cn } from '../../lib/cn.js';
import { formatDateOnly } from '../../lib/format.js';

export function ActivityChart({ weeks }) {
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const summary =
    total === 0
      ? `No applications were added in the last ${weeks.length} weeks.`
      : `You added ${total} ${total === 1 ? 'application' : 'applications'} over the last ${weeks.length} weeks.`;

  return (
    <div>
      <div role="img" aria-label={summary} className="flex items-end gap-2">
        {weeks.map((week) => (
          <div key={week.weekStart} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex h-32 w-full items-end">
              <div
                className={cn(
                  'w-full rounded-t-[4px]',
                  week.count === 0 ? 'bg-line' : 'bg-pine/80',
                )}
                style={{
                  height: week.count === 0 ? '2px' : `${Math.max((week.count / max) * 100, 6)}%`,
                }}
                title={`Week of ${formatDateOnly(week.weekStart)}: ${week.count}`}
              />
            </div>
            <span className="truncate text-meta text-muted">{formatDateOnly(week.weekStart)}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-body text-muted" aria-hidden="true">
        {summary}
      </p>
    </div>
  );
}
