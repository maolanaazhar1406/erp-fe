export function getReportParams(slug, startDate, endDate) {
  if (slug === 'balance-sheet') return { as_of_date: endDate };
  return { start_date: startDate, end_date: endDate };
}
