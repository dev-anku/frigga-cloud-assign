import { cn } from '../../lib/cn.js';
import {
  PIPELINE_STATUSES,
  STATUS_DOT_CLASS,
  STATUS_LABELS,
  STATUS_TEXT_CLASS,
  canTransition,
} from '../../lib/status.js';

function reachedIndexFor(status, history) {
  const currentIndex = PIPELINE_STATUSES.indexOf(status);
  const historyIndexes = (history ?? [])
    .map((entry) => PIPELINE_STATUSES.indexOf(entry.status))
    .filter((index) => index >= 0);

  return Math.max(-1, currentIndex, ...historyIndexes);
}

export function StatusTrail({
  status = 'wishlist',
  history = [],
  mode = 'display',
  counts,
  onChange,
  onSelect,
  showCurrentLabel = true,
  showRejectedLabel = true,
  disabled = false,
  className,
}) {
  const interactive = mode === 'interactive';
  const summary = mode === 'summary';
  const reachedIndex = reachedIndexFor(status, history);
  const colorClass = STATUS_DOT_CLASS[status] ?? STATUS_DOT_CLASS.wishlist;
  const textClass = STATUS_TEXT_CLASS[status] ?? STATUS_TEXT_CLASS.wishlist;
  const rejectedAllowed = interactive && !disabled && canTransition(status, 'rejected');

  if (summary) {
    return (
      <div className={cn('space-y-4', className)}>
        <div className="relative">
          <span
            className="absolute left-[12.5%] right-[12.5%] top-[9px] h-0.5 bg-line"
            aria-hidden="true"
          />
          <ol className="relative grid grid-cols-4">
            {PIPELINE_STATUSES.map((step) => (
              <li key={step} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelect?.(step)}
                  aria-label={`Show ${STATUS_LABELS[step]} applications`}
                  className="flex flex-col items-center gap-1 rounded-control px-2 py-1 transition-colors hover:bg-paper"
                >
                  <span
                    className={cn('h-2.5 w-2.5 rounded-full', STATUS_DOT_CLASS[step])}
                    aria-hidden="true"
                  />
                  <span className="text-meta text-muted">{STATUS_LABELS[step]}</span>
                  <span className="text-label font-semibold text-ink">{counts?.[step] ?? 0}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <button
          type="button"
          onClick={() => onSelect?.('rejected')}
          aria-label="Show Rejected applications"
          className="flex items-center gap-2 rounded-control px-2 py-1 text-meta text-status-rejected transition-colors hover:bg-paper"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-status-rejected" aria-hidden="true" />
          Rejected: {counts?.rejected ?? 0}
        </button>
      </div>
    );
  }

  const rejectedMarker =
    status === 'rejected' ? (
      <span className="flex items-center gap-2 px-2 py-1 text-meta font-medium text-status-rejected">
        <span className="h-2.5 w-2.5 rounded-full bg-status-rejected" aria-hidden="true" />
        {showRejectedLabel ? 'Rejected' : <span className="sr-only">Rejected</span>}
      </span>
    ) : interactive && rejectedAllowed ? (
      <button
        type="button"
        onClick={() => onChange?.('rejected')}
        aria-label="Set status to Rejected"
        title="Rejected"
        className="flex items-center gap-2 rounded-control px-2 py-1 text-meta text-status-rejected transition-colors hover:bg-paper"
      >
        <span
          className="h-2.5 w-2.5 rounded-full border border-status-rejected"
          aria-hidden="true"
        />
        {showRejectedLabel ? 'Rejected' : <span className="sr-only">Rejected</span>}
      </button>
    ) : interactive ? (
      <span className="flex items-center gap-2 px-2 py-1 text-meta text-muted" title="Rejected">
        <span className="h-2.5 w-2.5 rounded-full border border-line" aria-hidden="true" />
        {showRejectedLabel && 'Rejected'}
      </span>
    ) : null;

  return (
    <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-2', className)}>
      <ol className="flex items-center">
        {PIPELINE_STATUSES.map((step, index) => {
          const isCurrent = status === step;
          const reached = index <= reachedIndex;
          const canSet = interactive && !disabled && canTransition(status, step);

          const dot = (
            <span
              className={cn(
                'block rounded-full transition-all duration-[250ms]',
                reached ? colorClass : 'border border-line bg-surface',
                isCurrent ? 'h-3 w-3' : 'h-2.5 w-2.5',
              )}
              aria-hidden="true"
            />
          );

          const label =
            isCurrent && showCurrentLabel ? (
              <span className={cn('ml-2 text-meta font-medium', textClass)}>
                {STATUS_LABELS[step]}
              </span>
            ) : null;

          return (
            <li key={step} className="flex items-center">
              {index > 0 && (
                <span
                  className={cn(
                    'mx-2 h-0.5 w-5 rounded-full transition-colors duration-[250ms]',
                    reached ? colorClass : 'bg-line',
                  )}
                  aria-hidden="true"
                />
              )}
              {canSet ? (
                <button
                  type="button"
                  onClick={() => onChange?.(step)}
                  aria-label={`Set status to ${STATUS_LABELS[step]}`}
                  title={STATUS_LABELS[step]}
                  className="-m-1 flex items-center rounded-full p-1 transition-colors hover:bg-paper"
                >
                  {dot}
                  {label}
                </button>
              ) : (
                <span className="flex items-center" title={STATUS_LABELS[step]}>
                  {dot}
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {rejectedMarker}
      {!showCurrentLabel && (
        <span className="sr-only">Current status: {STATUS_LABELS[status]}</span>
      )}
    </div>
  );
}
