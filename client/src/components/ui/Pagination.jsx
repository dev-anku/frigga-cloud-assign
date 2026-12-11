import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn.js';

function pageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) {
    items.push('start-ellipsis');
  }

  for (let number = start; number <= end; number += 1) {
    items.push(number);
  }

  if (end < totalPages - 1) {
    items.push('end-ellipsis');
  }

  items.push(totalPages);
  return items;
}

export function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-2 border-t border-line px-4 py-3"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex h-10 items-center gap-1 rounded-control px-3 text-label text-muted transition-colors hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-50"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Previous
      </button>

      <div className="flex items-center gap-1">
        {pageItems(page, totalPages).map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Page ${item}`}
              className={cn(
                'h-10 min-w-10 rounded-control px-2 text-meta transition-colors',
                item === page ? 'bg-pine text-white' : 'text-muted hover:bg-paper hover:text-ink',
              )}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1 text-meta text-muted" aria-hidden="true">
              …
            </span>
          ),
        )}
      </div>

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="inline-flex h-10 items-center gap-1 rounded-control px-3 text-label text-muted transition-colors hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-50"
      >
        Next
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
