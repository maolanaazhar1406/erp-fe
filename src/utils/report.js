const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultDashboardPeriod(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    startDate: formatLocalDate(start),
    endDate: formatLocalDate(now),
  };
}

export function buildSalesChartSeries(details, startDate, endDate) {
  const rows = Array.isArray(details) ? details : [];
  const start = startDate ? new Date(`${startDate}T00:00:00`) : null;
  const end = endDate ? new Date(`${endDate}T00:00:00`) : null;
  const validRange = start && end && !isNaN(start) && !isNaN(end) && start <= end;
  const dayCount = validRange ? Math.round((end - start) / 86400000) + 1 : 0;

  if (validRange && dayCount <= 45) {
    const totalsByDay = new Map();
    for (let i = 0; i < dayCount; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      totalsByDay.set(formatLocalDate(d), 0);
    }

    rows.forEach((row) => {
      const dk = Object.keys(row).find((k) => /date/i.test(k));
      const tk = Object.keys(row).find((k) => /total|amount/i.test(k));
      if (!dk || !tk || !row[dk]) return;
      const key = String(row[dk]).slice(0, 10);
      if (totalsByDay.has(key)) {
        totalsByDay.set(key, totalsByDay.get(key) + (Number(row[tk]) || 0));
      }
    });

    const points = Array.from(totalsByDay.entries()).map(([iso, value]) => {
      const [, m, d] = iso.split('-');
      return { label: `${d}/${m}`, value };
    });
    return { mode: 'daily', points };
  }

  const sums = Array(12).fill(0);
  rows.forEach((row) => {
    const dk = Object.keys(row).find((k) => /date/i.test(k));
    const tk = Object.keys(row).find((k) => /total|amount/i.test(k));
    if (!dk || !tk || !row[dk]) return;
    const d = new Date(`${String(row[dk]).slice(0, 10)}T00:00:00`);
    if (!isNaN(d)) sums[d.getMonth()] += Number(row[tk]) || 0;
  });

  return {
    mode: 'monthly',
    points: MONTHS.map((label, i) => ({ label, value: sums[i] })),
  };
}

export function getReportParams(slug, startDate, endDate) {
  if (slug === 'balance-sheet') return { as_of_date: endDate };
  return { start_date: startDate, end_date: endDate };
}
