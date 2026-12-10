export function startOfDayUTC(date = new Date()) {
  const result = new Date(date);
  result.setUTCHours(0, 0, 0, 0);
  return result;
}

export function startOfWeekUTC(date = new Date()) {
  const result = startOfDayUTC(date);
  const day = result.getUTCDay();
  const diff = (day + 6) % 7;
  result.setUTCDate(result.getUTCDate() - diff);
  return result;
}

export function addDaysUTC(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function addWeeksUTC(date, weeks) {
  return addDaysUTC(date, weeks * 7);
}
