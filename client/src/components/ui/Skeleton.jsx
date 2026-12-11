import { cn } from '../../lib/cn.js';

export function Skeleton({ className }) {
  return <div className={cn('rounded-control bg-line/60', className)} aria-hidden="true" />;
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 border-b border-line px-4 py-4 last:border-b-0">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-3 w-32" />
      <Skeleton className="ml-auto h-3 w-20" />
      <Skeleton className="h-3 w-16" />
    </div>
  );
}

export function SkeletonBlock({ className }) {
  return <Skeleton className={cn('h-24 w-full', className)} />;
}
