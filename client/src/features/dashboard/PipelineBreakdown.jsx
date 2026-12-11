import { Link } from 'react-router-dom';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { cn } from '../../lib/cn.js';
import { ALL_STATUSES, STATUS_DOT_CLASS, STATUS_LABELS } from '../../lib/status.js';

export function PipelineBreakdown({ byStatus = {}, total = 0 }) {
  const active = total - (byStatus.rejected ?? 0);

  return (
    <section
      aria-labelledby="pipeline-heading"
      className="rounded-panel border border-line bg-surface"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 id="pipeline-heading" className="text-section text-ink">
            Pipeline overview
          </h2>
          <p className="mt-1 text-meta text-muted">
            {total} {total === 1 ? 'application' : 'applications'} · {active} active
          </p>
        </div>
        <Link to="/applications" className="text-label font-medium text-pine hover:underline">
          View all
        </Link>
      </div>

      {total === 0 ? (
        <p className="px-4 py-8 text-center text-body text-muted">
          No applications yet. Add one to start tracking your pipeline.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {ALL_STATUSES.map((status) => {
            const count = byStatus[status] ?? 0;
            const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

            return (
              <li key={status}>
                <Link
                  to={`/applications?status=${status}`}
                  aria-label={`View ${STATUS_LABELS[status]} applications: ${count}`}
                  className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-paper"
                >
                  <span className="w-24 shrink-0">
                    <StatusBadge status={status} size="sm" />
                  </span>
                  <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
                    <span
                      className={cn(
                        'block h-full rounded-full transition-[width] duration-300',
                        STATUS_DOT_CLASS[status] ?? 'bg-muted',
                      )}
                      style={{ width: `${percentage}%` }}
                    />
                  </span>
                  <span className="w-8 text-right text-label font-semibold tabular-nums text-ink">
                    {count}
                  </span>
                  <span className="w-9 text-right text-meta tabular-nums text-muted">
                    {percentage}%
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
