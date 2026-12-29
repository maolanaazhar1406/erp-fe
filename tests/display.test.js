import test from 'node:test';
import assert from 'node:assert/strict';
import { filterVisibleEntries, filterVisibleKeys, isHiddenField } from '../src/utils/display.js';

test('isHiddenField detects internal id and user reference fields', () => {
  for (const key of ['id', 'ID', 'supplier_id', 'po_id', 'warehouse_id', 'customer_id', 'created_by', 'updated_by']) {
    assert.equal(isHiddenField(key), true, `expected ${key} to be hidden`);
  }

  for (const key of ['po_number', 'supplier_name', 'warehouse_name', 'order_date', 'notes', 'status']) {
    assert.equal(isHiddenField(key), false, `expected ${key} to be visible`);
  }
});

test('filterVisibleKeys and filterVisibleEntries strip internal id fields', () => {
  assert.deepEqual(
    filterVisibleKeys(['id', 'po_number', 'supplier_id', 'supplier_name', 'created_by']),
    ['po_number', 'supplier_name'],
  );

  assert.deepEqual(
    filterVisibleEntries([
      ['id', 1],
      ['gr_number', 'GR-001'],
      ['po_id', 1],
      ['warehouse_id', 1],
      ['warehouse_name', 'Gudang Utama'],
      ['created_by', 1],
    ]),
    [
      ['gr_number', 'GR-001'],
      ['warehouse_name', 'Gudang Utama'],
    ],
  );
});
