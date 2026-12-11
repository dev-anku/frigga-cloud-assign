import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge.jsx';
import { cn } from '../../lib/cn.js';
import { STATUS_DOT_CLASS, STATUS_LABELS, STATUS_TRANSITIONS } from '../../lib/status.js';

export function StatusMenu({ status, onChange, disabled = false, className }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const firstItemRef = useRef(null);
  const menuId = useId();
  const options = STATUS_TRANSITIONS[status] ?? [];
  const label = STATUS_LABELS[status] ?? status;

  useEffect(() => {
    if (open) {
      firstItemRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (options.length === 0) {
    return (
      <StatusBadge
        status={status}
        className={className}
        title="This application is closed. No further status changes."
      />
    );
  }

  const choose = (nextStatus) => {
    setOpen(false);
    onChange?.(nextStatus);
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className={cn('relative inline-block', className)}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Change status. Current status: ${label}`}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-1.5 rounded-control transition-opacity hover:opacity-80 disabled:pointer-events-none disabled:opacity-60"
      >
        <StatusBadge status={status} />
        <ChevronDown
          className={cn('h-3.5 w-3.5 text-muted transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Change application status"
          className="absolute left-0 z-20 mt-2 w-56 animate-fade-in rounded-panel border border-line bg-surface p-1.5 shadow-float"
        >
          <p className="px-2.5 py-1.5 text-meta font-medium uppercase tracking-wide text-muted">
            Move to
          </p>
          {options.map((option, index) => (
            <button
              key={option}
              ref={index === 0 ? firstItemRef : undefined}
              type="button"
              role="menuitem"
              onClick={() => choose(option)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left text-body transition-colors hover:bg-paper',
                option === 'rejected' ? 'text-status-rejected' : 'text-ink',
              )}
            >
              <span
                className={cn(
                  'h-2 w-2 shrink-0 rounded-full',
                  STATUS_DOT_CLASS[option] ?? 'bg-muted',
                )}
                aria-hidden="true"
              />
              {option === 'rejected'
                ? 'Mark as rejected'
                : `Move to ${STATUS_LABELS[option] ?? option}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
