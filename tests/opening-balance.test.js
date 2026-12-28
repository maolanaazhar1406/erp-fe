import test from 'node:test';
import assert from 'node:assert/strict';
import { resources } from '../src/config/resources.js';
import { applyLineFieldChange } from '../src/utils/form.js';

const openingBalance = resources['opening-balance'];
const linesField = openingBalance.fields.find(field => field.name === 'lines');

test('opening balance form starts with two account lines', () => {
  assert.equal(linesField.minRows, 2);
});

test('opening balance rejects a single balanced-looking line', () => {
  assert.equal(openingBalance.validate({
    lines: [{ account_id: 1, debit: 100, credit: 100 }],
  }), 'Saldo awal minimal terdiri dari dua baris akun.');
});

test('opening balance accepts balanced debit and credit on separate account lines', () => {
  assert.equal(openingBalance.validate({
    lines: [
      { account_id: 1, debit: 100, credit: 0 },
      { account_id: 2, debit: 0, credit: 100 },
    ],
  }), null);
});

test('opening balance footer does not mark one line as valid just because it balances itself', () => {
  assert.deepEqual(linesField.footer([
    { debit: 100, credit: 100 },
  ]), {
    tone: 'bad',
    text: 'Saldo awal minimal terdiri dari dua baris akun.',
  });
});

test('entering debit clears credit on the same opening balance line', () => {
  const debitField = linesField.fields.find(field => field.name === 'debit');
  assert.deepEqual(
    applyLineFieldChange({ debit: 0, credit: 100 }, debitField, '250'),
    { debit: '250', credit: 0 },
  );
});

test('entering credit clears debit on the same opening balance line', () => {
  const creditField = linesField.fields.find(field => field.name === 'credit');
  assert.deepEqual(
    applyLineFieldChange({ debit: 100, credit: 0 }, creditField, '250'),
    { debit: 0, credit: '250' },
  );
});
