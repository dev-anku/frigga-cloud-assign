import { cn } from '../../lib/cn.js';
import { STATUS_DOT_CLASS, STATUS_LABELS } from '../../lib/status.js';

const SIZES = {
  sm: 'gap-1.5 px-2 py-0.5 text-meta',
  md: 'gap-2 px-2.5 py-1 text-label',
};

export function StatusBadge({ status, size = 'md', className, ...props }) {
  const label = STATUS_LABELS[status] ?? status ?? 'Unknown';
  const dotClass = STATUS_DOT_CLASS[status] ?? 'bg-muted';

  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center rounded-full border border-line bg-surface font-medium text-ink',
        SIZES[size],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dotClass)} aria-hidden="true" />
      {label}
    </span>
  );
}
