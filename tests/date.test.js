import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate } from '../src/utils/date.js';

test('formatDate formats date-only values without shifting the calendar day', () => {
  assert.equal(formatDate('2024-01-15'), '15-jan-2024');
  assert.equal(formatDate('2024-10-09'), '09-okt-2024');
});

test('formatDate formats ISO timestamps using the local calendar date', () => {
  const value = '2024-01-15T12:30:00Z';
  const date = new Date(value);
  const expected = `${String(date.getDate()).padStart(2, '0')}-jan-${date.getFullYear()}`;

  assert.equal(formatDate(value), expected);
});

test('formatDate returns null for unsupported or invalid values', () => {
  assert.equal(formatDate(null), null);
  assert.equal(formatDate(''), null);
  assert.equal(formatDate('15-01-2024'), null);
  assert.equal(formatDate('invalidTdate'), null);
});
