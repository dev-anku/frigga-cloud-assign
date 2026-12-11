import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { ALL_STATUSES } from '../../lib/status.js';

export const DEFAULT_SORT = '-createdAt';

export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: 'company', label: 'Company A–Z' },
  { value: '-company', label: 'Company Z–A' },
  { value: '-appliedDate', label: 'Applied date' },
  { value: 'followUpDate', label: 'Follow-up date' },
];

function parseState(params) {
  const rawStatus = params.get('status');
  const rawSort = params.get('sort');
  const rawPage = Number.parseInt(params.get('page') ?? '1', 10);

  return {
    search: params.get('search')?.trim() ?? '',
    status: ALL_STATUSES.includes(rawStatus) ? rawStatus : '',
    sort: SORT_OPTIONS.some((option) => option.value === rawSort) ? rawSort : DEFAULT_SORT,
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    view: params.get('view') ?? '',
  };
}

export function useApplicationFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = parseState(searchParams);
  const [searchInput, setSearchInput] = useState(state.search);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  useEffect(() => {
    const current = searchParams.get('search')?.trim() ?? '';

    if (debouncedSearch === current) {
      return;
    }

    const next = new URLSearchParams(searchParams);
    if (debouncedSearch) {
      next.set('search', debouncedSearch);
    } else {
      next.delete('search');
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, searchParams, setSearchParams]);

  const apply = (patch, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(patch)) {
      if (value === '' || value === null || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }

    if (resetPage && !('page' in patch)) {
      next.delete('page');
    }

    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchInput('');
    const next = new URLSearchParams(searchParams);
    next.delete('status');
    next.delete('page');
    next.delete('view');
    setSearchParams(next, { replace: true });
  };

  return {
    ...state,
    searchInput,
    setSearchInput,
    setStatus: (status) => apply({ status }),
    setSort: (sort) => apply({ sort }),
    setPage: (page) => apply({ page }, { resetPage: false }),
    setView: (view) => apply({ view }, { resetPage: false }),
    clearFilters,
  };
}
