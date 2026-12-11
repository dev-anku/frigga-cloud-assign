import { forwardRef, useId } from 'react';
import { cn } from '../../lib/cn.js';

export const Input = forwardRef(function Input(
  { label, hint, error, id, className, rightAdornment, hideLabel = false, ...props },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={cn('text-label text-ink', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-10 w-full rounded-control border bg-surface px-3 text-body text-ink placeholder:text-muted/70',
            error ? 'border-danger' : 'border-line',
            rightAdornment && 'pr-11',
            className,
          )}
          {...props}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-1 flex items-center">{rightAdornment}</div>
        )}
      </div>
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
