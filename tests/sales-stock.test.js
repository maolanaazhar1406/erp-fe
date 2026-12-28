import test from 'node:test';
import assert from 'node:assert/strict';
import { getAvailableQuantity, validateAvailableQuantities } from '../src/utils/form.js';

const stock = [
  { product_id: 7, product_name: 'Laptop', quantity: 10, available_quantity: 8 },
];

test('sales quantity is limited to available stock after other rows', () => {
  const lines = [
    { product_id: '7', quantity: '3' },
    { product_id: '7', quantity: '2' },
  ];

  assert.equal(getAvailableQuantity(lines, stock, '7', 0), 6);
  assert.equal(getAvailableQuantity(lines, stock, '7', 1), 5);
});

test('sales stock validation aggregates duplicate product lines', () => {
  assert.equal(
    validateAvailableQuantities([
      { product_id: 7, quantity: 5 },
      { product_id: 7, quantity: 4 },
    ], stock),
    'Stok Laptop tidak cukup. Tersedia 8, diminta 9.',
  );
});

test('sales stock validation accepts requests within available quantity', () => {
  assert.equal(
    validateAvailableQuantities([
      { product_id: 7, quantity: 5 },
      { product_id: 7, quantity: 3 },
    ], stock),
    null,
  );
});
