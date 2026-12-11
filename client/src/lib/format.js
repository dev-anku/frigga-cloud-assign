const MS_PER_DAY = 24 * 60 * 60 * 1000;

const dateOnlyFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

const dateOnlyWithYearFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const salaryFormatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });

export function formatDateOnly(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const formatter =
    date.getUTCFullYear() === new Date().getUTCFullYear()
      ? dateOnlyFormatter
      : dateOnlyWithYearFormatter;
  return formatter.format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return dateTimeFormatter.format(date);
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

export function todayDateInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatSalaryRange(min, max) {
  if (min == null && max == null) return '—';

  if (min != null && max != null) {
    return `${salaryFormatter.format(min)} – ${salaryFormatter.format(max)}`;
  }

  if (min != null) {
    return `From ${salaryFormatter.format(min)}`;
  }

  return `Up to ${salaryFormatter.format(max)}`;
}

export function daysUntil(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const now = new Date();
  const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUTC = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

  return Math.round((targetUTC - todayUTC) / MS_PER_DAY);
}

export function getFollowUpState(value) {
  const days = daysUntil(value);

  if (days == null) {
    return { state: 'none', days: null };
  }

  if (days < 0) {
    return { state: 'overdue', days: Math.abs(days) };
  }

  if (days === 0) {
    return { state: 'today', days: 0 };
  }

  return { state: 'upcoming', days };
}

export function describeFollowUp(value) {
  const { state, days } = getFollowUpState(value);

  if (state === 'overdue') {
    return `Follow-up overdue by ${days} ${days === 1 ? 'day' : 'days'}`;
  }

  if (state === 'today') {
    return 'Follow-up today';
  }

  if (state === 'upcoming') {
    return `Follow-up in ${days} ${days === 1 ? 'day' : 'days'}`;
  }

  return 'No follow-up set';
}
