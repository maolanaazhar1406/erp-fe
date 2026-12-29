import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areOrderItemsUnchanged,
  calculateOrderTotals,
  filterSelectOptions,
  findEffectiveTaxRate,
  getAvailableQuantity,
  getEffectiveInventoryForOrder,
} from '../src/utils/form.js';

const taxes = [
  {
    id: 1,
    code: 'NON-PPN',
    name: 'Bebas Pajak',
    tax_type: 'both',
    rate: 0,
    effective_from: '2020-01-01',
    effective_to: '',
    is_default: false,
    is_active: true,
  },
  {
    id: 2,
    code: 'PPN-11',
    name: 'PPN 11%',
    tax_type: 'both',
    rate: 11,
    effective_from: '2022-04-01',
    effective_to: '2024-12-31',
    is_default: true,
    is_active: true,
  },
  {
    id: 3,
    code: 'PPN-12',
    name: 'PPN 12%',
    tax_type: 'both',
    rate: 12,
    effective_from: '2025-01-01',
    effective_to: '',
    is_default: true,
    is_active: true,
  },
];

test('findEffectiveTaxRate picks annual default tax by order date or explicit selection', () => {
  assert.equal(findEffectiveTaxRate(taxes, '', '2024-06-15', 'sales')?.code, 'PPN-11');
  assert.equal(findEffectiveTaxRate(taxes, '', '2025-02-01', 'purchase')?.code, 'PPN-12');
  assert.equal(findEffectiveTaxRate(taxes, 1, '2025-02-01', 'sales')?.code, 'NON-PPN');
});

test('calculateOrderTotals computes subtotal, tax amount, and grand total', () => {
  const lines = [
    { quantity: 2, unit_price: 50000 },
    { quantity: 1, unit_price: 25000 },
  ];

  assert.deepEqual(calculateOrderTotals(lines, 12), {
    subtotal: 125000,
    taxRate: 12,
    taxAmount: 15000,
    totalAmount: 140000,
  });

  assert.deepEqual(calculateOrderTotals(lines, 0), {
    subtotal: 125000,
    taxRate: 0,
    taxAmount: 0,
    totalAmount: 125000,
  });
});

test('getEffectiveInventoryForOrder restores self-reserved stock when editing draft/confirmed order', () => {
  // Gudang 1 punya stok fisik 10 yang seluruhnya tereservasi oleh SO #1 (available_quantity = 0)
  const inventory = [
    { product_id: 7, warehouse_id: 1, quantity: 10, available_quantity: 0 },
  ];
  const existingDraftSO = {
    id: 1,
    status: 'draft',
    warehouse_id: 1,
    items: [{ product_id: 7, quantity: 10, unit_price: 13000000 }],
  };

  const effective = getEffectiveInventoryForOrder(inventory, existingDraftSO, 1);
  assert.equal(getAvailableQuantity(existingDraftSO.items, effective, 7, 0, 'quantity', 1), 10);
  assert.equal(areOrderItemsUnchanged(existingDraftSO.items, [{ product_id: 7, quantity: 10 }]), true);
  assert.equal(areOrderItemsUnchanged(existingDraftSO.items, [{ product_id: 7, quantity: 11 }]), false);
});

test('filterSelectOptions hides non-confirmed purchase orders from goods receipt dropdown', () => {
  const orders = [
    { id: 1, po_number: 'PO-20261228-0001', status: 'received' },
    { id: 2, po_number: 'PO-20261229-0002', status: 'confirmed' },
    { id: 3, po_number: 'PO-20261229-0003', status: 'draft' },
    { id: 4, po_number: 'PO-20261229-0004', status: 'cancelled' },
  ];

  const filtered = filterSelectOptions(orders, { optionFilter: o => o.status === 'confirmed' });
  assert.deepEqual(filtered.map(o => o.po_number), ['PO-20261229-0002']);
});
