import { cn } from '../../lib/cn.js';

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center px-6 py-16 text-center', className)}
    >
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-pine/10 text-pine">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h2 className="text-section text-ink">{title}</h2>
      {description && <p className="mt-2 max-w-md text-body text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
