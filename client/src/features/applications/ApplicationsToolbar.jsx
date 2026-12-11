import { Search } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { ALL_STATUSES, STATUS_LABELS } from '../../lib/status.js';
import { SORT_OPTIONS } from './useApplicationFilters.js';

export function ApplicationsToolbar({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  onClear,
  showClear,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <Input
          label="Search applications"
          hideLabel
          placeholder="Search company or role…"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          rightAdornment={<Search className="h-4 w-4 text-muted" aria-hidden="true" />}
        />
      </div>

      <Select
        label="Status"
        hideLabel
        className="sm:w-44"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
      >
        <option value="">All statuses</option>
        {ALL_STATUSES.map((value) => (
          <option key={value} value={value}>
            {STATUS_LABELS[value]}
          </option>
        ))}
      </Select>

      <Select
        label="Sort"
        hideLabel
        className="sm:w-48"
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      {showClear && (
        <Button variant="ghost" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
