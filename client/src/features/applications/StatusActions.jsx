import { Button } from '../../components/ui/Button.jsx';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { cn } from '../../lib/cn.js';
import { STATUS_DOT_CLASS, STATUS_LABELS, STATUS_TRANSITIONS } from '../../lib/status.js';

export function StatusActions({ status, onChange, disabled = false }) {
  const options = STATUS_TRANSITIONS[status] ?? [];

  return (
    <section
      aria-labelledby="status-actions-heading"
      className="rounded-panel border border-line bg-surface p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="status-actions-heading" className="text-label font-semibold text-ink">
          Change status
        </h3>
        <StatusBadge status={status} />
      </div>

      {options.length === 0 ? (
        <p className="mt-3 text-meta text-muted">
          This application is closed. No further status changes are available.
        </p>
      ) : (
        <>
          <p className="mt-3 text-meta text-muted">
            Choose the next stage. Changes save immediately.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {options.map((option) => {
              const actionLabel =
                option === 'rejected'
                  ? 'Mark as rejected'
                  : `Move to ${STATUS_LABELS[option] ?? option}`;

              return (
                <Button
                  key={option}
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  aria-label={actionLabel}
                  onClick={() => onChange?.(option)}
                  className={cn(option === 'rejected' && 'text-status-rejected')}
                >
                  <span
                    className={cn('h-2 w-2 rounded-full', STATUS_DOT_CLASS[option] ?? 'bg-muted')}
                    aria-hidden="true"
                  />
                  {actionLabel}
                </Button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
