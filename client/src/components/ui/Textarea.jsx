import { forwardRef, useId } from 'react';
import { cn } from '../../lib/cn.js';

export const Textarea = forwardRef(function Textarea(
  { label, hint, error, id, className, rows = 4, ...props },
  ref,
) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  const hintId = hint ? `${textareaId}-hint` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={textareaId} className="text-label text-ink">
        {label}
      </label>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'max-h-48 w-full resize-y rounded-control border bg-surface px-3 py-2 text-body text-ink placeholder:text-muted/70',
          error ? 'border-danger' : 'border-line',
          className,
        )}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="text-meta text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-meta text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
});
