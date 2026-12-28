import test from 'node:test';
import assert from 'node:assert/strict';
import { getReportParams } from '../src/utils/report.js';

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
