import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterInventoryByWarehouse,
  getAvailableQuantity,
  getStockForProduct,
  validateAvailableQuantities,
} from '../src/utils/form.js';

const multiWarehouseStock = [
  { product_id: 7, product_name: 'Laptop', warehouse_id: 1, warehouse_name: 'Gudang Utama', quantity: 10, available_quantity: 8 },
  { product_id: 7, product_name: 'Laptop', warehouse_id: 2, warehouse_name: 'Gudang Cabang', quantity: 3, available_quantity: 2 },
  { product_id: 9, product_name: 'Mouse', warehouse_id: 1, warehouse_name: 'Gudang Utama', quantity: 15, available_quantity: 15 },
];

test('filterInventoryByWarehouse isolates rows by selected warehouse', () => {
  assert.equal(filterInventoryByWarehouse(multiWarehouseStock, null).length, 3);
  assert.equal(filterInventoryByWarehouse(multiWarehouseStock, '').length, 3);
  assert.equal(filterInventoryByWarehouse(multiWarehouseStock, '1').length, 2);
  assert.equal(filterInventoryByWarehouse(multiWarehouseStock, 2).length, 1);
  assert.equal(filterInventoryByWarehouse(multiWarehouseStock, 99).length, 0);
});

test('getStockForProduct returns stock strictly from the requested warehouse', () => {
  assert.equal(getStockForProduct(multiWarehouseStock, 7, 1)?.available_quantity, 8);
  assert.equal(getStockForProduct(multiWarehouseStock, 7, 2)?.available_quantity, 2);
  assert.equal(getStockForProduct(multiWarehouseStock, 9, 2), null);
});

test('getAvailableQuantity scopes stock and reservations per selected warehouse', () => {
  const lines = [
    { product_id: '7', quantity: '1' },
    { product_id: '7', quantity: '1' },
  ];

  // Gudang Utama punya 8 tersedia
  assert.equal(getAvailableQuantity(lines, multiWarehouseStock, '7', 0, 'quantity', '1'), 7);
  // Gudang Cabang hanya punya 2 tersedia
  assert.equal(getAvailableQuantity(lines, multiWarehouseStock, '7', 0, 'quantity', '2'), 1);
  // Produk tanpa stok di Gudang Cabang mengembalikan 0
  assert.equal(getAvailableQuantity([], multiWarehouseStock, '9', 0, 'quantity', '2'), 0);
});

test('validateAvailableQuantities rejects sales exceeding selected warehouse stock', () => {
  const err = validateAvailableQuantities(
    [{ product_id: 7, quantity: 3 }],
    multiWarehouseStock,
    'product_id',
    'quantity',
    2,
  );
  assert.equal(err, 'Stok Laptop di gudang yang dipilih tidak cukup. Tersedia 2, diminta 3.');

  // Produk ada di gudang 1 tapi tidak ada di gudang 2
  const missingErr = validateAvailableQuantities(
    [{ product_id: 9, quantity: 1 }],
    multiWarehouseStock,
    'product_id',
    'quantity',
    2,
  );
  assert.equal(missingErr, 'Stok Mouse di gudang yang dipilih tidak cukup. Tersedia 0, diminta 1.');

  // Stok cukup di Gudang Utama (8 >= 5)
  assert.equal(
    validateAvailableQuantities(
      [{ product_id: 7, quantity: 5 }],
      multiWarehouseStock,
      'product_id',
      'quantity',
      1,
    ),
    null,
  );
});
