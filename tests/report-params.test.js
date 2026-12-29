import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSalesChartSeries,
  getDefaultDashboardPeriod,
  getReportParams,
} from '../src/utils/report.js';

test('balance sheet requests the selected as-of date', () => {
  assert.deepEqual(getReportParams('balance-sheet', '2026-01-01', '2026-12-28'), {
    as_of_date: '2026-12-28',
  });
});

test('period reports keep their start and end date filters', () => {
  assert.deepEqual(getReportParams('profit-loss', '2026-01-01', '2026-12-28'), {
    start_date: '2026-01-01',
    end_date: '2026-12-28',
  });
});

test('default dashboard period spans first day of current month to today', () => {
  const sampleNow = new Date(2026, 11, 29, 13, 15, 0);
  assert.deepEqual(getDefaultDashboardPeriod(sampleNow), {
    startDate: '2026-12-01',
    endDate: '2026-12-29',
  });
});

test('buildSalesChartSeries buckets short ranges daily', () => {
  const series = buildSalesChartSeries(
    [
      { order_date: '2026-12-28', total_amount: 1000000 },
      { order_date: '2026-12-28', total_amount: 500000 },
      { order_date: '2026-12-30', total_amount: 2500000 },
    ],
    '2026-12-28',
    '2026-12-31',
  );
  assert.equal(series.mode, 'daily');
  assert.deepEqual(series.points, [
    { label: '28/12', value: 1500000 },
    { label: '29/12', value: 0 },
    { label: '30/12', value: 2500000 },
    { label: '31/12', value: 0 },
  ]);
});

test('buildSalesChartSeries buckets long ranges monthly', () => {
  const series = buildSalesChartSeries(
    [
      { order_date: '2026-01-15', total_amount: 2000000 },
      { order_date: '2026-12-29', total_amount: 3000000 },
    ],
    '2026-01-01',
    '2026-12-31',
  );
  assert.equal(series.mode, 'monthly');
  assert.equal(series.points.length, 12);
  assert.deepEqual(series.points[0], { label: 'Jan', value: 2000000 });
  assert.deepEqual(series.points[11], { label: 'Des', value: 3000000 });
});
