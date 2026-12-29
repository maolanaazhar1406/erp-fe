import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areOrderItemsUnchanged,
  calculateOrderTotals,
  filterSelectOptions,
  findEffectiveTaxRate,
  getAvailableQuantity,
  getEffectiveInventoryForOrder,
  validateReturnLineQuantities,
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

test('filterSelectOptions hides paid payable and receivable entries from payment reference select', () => {
  const isUnpaid = o => o.status !== 'paid' && Number(o.amount || 0) - Number(o.paid_amount || 0) > 0;

  const payables = [
    { id: 1, po_number: 'PO-001', amount: 120000000, paid_amount: 120000000, status: 'paid' },
    { id: 2, po_number: 'PO-002', amount: 16800000, paid_amount: 0, status: 'unpaid' },
    { id: 3, po_number: 'PO-003', amount: 10000000, paid_amount: 4000000, status: 'partial' },
  ];
  assert.deepEqual(
    filterSelectOptions(payables, { optionFilter: isUnpaid }).map(x => x.po_number),
    ['PO-002', 'PO-003'],
  );

  const receivables = [
    { id: 1, so_number: 'SO-001', amount: 130000000, paid_amount: 130000000, status: 'paid' },
    { id: 2, so_number: 'SO-002', amount: 5000000, paid_amount: 1000000, status: 'partial' },
  ];
  assert.deepEqual(
    filterSelectOptions(receivables, { optionFilter: isUnpaid }).map(x => x.so_number),
    ['SO-002'],
  );
});

test('filterSelectOptions limits payment account options to active 11xx cash and bank assets', () => {
  const accounts = [
    { id: 1, code: '1000', name: 'Assets', account_type: 'asset', is_active: true },
    { id: 2, code: '1100', name: 'Cash', account_type: 'asset', is_active: true },
    { id: 3, code: '1110', name: 'Bank BCA', account_type: 'asset', is_active: true },
    { id: 4, code: '1120', name: 'Bank Mandiri', account_type: 'asset', is_active: true },
    { id: 5, code: '1130', name: 'Bank Nonaktif', account_type: 'asset', is_active: false },
    { id: 6, code: '2100', name: 'Accounts Payable', account_type: 'liability', is_active: true },
  ];
  const isCashOrBank = a => a.account_type === 'asset' && /^11/.test(String(a.code || '')) && a.is_active !== false;

  assert.deepEqual(
    filterSelectOptions(accounts, { optionFilter: isCashOrBank }).map(a => a.code),
    ['1100', '1110', '1120'],
  );
});

test('filterSelectOptions scopes purchase returns to received POs and sales returns to delivered SOs', () => {
  const pos = [
    { id: 1, po_number: 'PO-001', status: 'draft' },
    { id: 2, po_number: 'PO-002', status: 'confirmed' },
    { id: 3, po_number: 'PO-003', status: 'received' },
  ];
  assert.deepEqual(
    filterSelectOptions(pos, { optionFilter: o => o.status === 'received' }).map(o => o.po_number),
    ['PO-003'],
  );

  const sos = [
    { id: 1, so_number: 'SO-001', status: 'confirmed' },
    { id: 2, so_number: 'SO-002', status: 'delivered' },
    { id: 3, so_number: 'SO-003', status: 'cancelled' },
  ];
  assert.deepEqual(
    filterSelectOptions(sos, { optionFilter: o => o.status === 'delivered' }).map(o => o.so_number),
    ['SO-002'],
  );
});

test('validateReturnLineQuantities blocks quantities exceeding order quantity', () => {
  assert.equal(
    validateReturnLineQuantities([{ product_id: 1, quantity_returned: 10, max_quantity: 10 }]),
    null,
  );
  assert.equal(
    validateReturnLineQuantities([{ product_id: 1, quantity_returned: 101, max_quantity: 10 }]),
    'Qty retur pada baris 1 (101) tidak boleh melebihi kuantiti order (10).',
  );
  assert.equal(
    validateReturnLineQuantities([{ product_id: 1, quantity_returned: 0, max_quantity: 10 }]),
    'Qty retur pada baris 1 harus lebih besar dari 0.',
  );
});

test('filterSelectOptions shows only approved returns with remaining refund balance', () => {
  const isRefundable = o => o.status === 'approved' && Number(o.refund_amount || 0) - Number(o.refunded_amount || 0) > 0;
  const returns = [
    { id: 1, pr_number: 'PR-001', status: 'pending', refund_amount: 100000, refunded_amount: 0 },
    { id: 2, pr_number: 'PR-002', status: 'approved', refund_amount: 0, refunded_amount: 0 },
    { id: 3, pr_number: 'PR-003', status: 'approved', refund_amount: 100000, refunded_amount: 100000 },
    { id: 4, pr_number: 'PR-004', status: 'approved', refund_amount: 100000, refunded_amount: 40000 },
  ];

  assert.deepEqual(
    filterSelectOptions(returns, { optionFilter: isRefundable }).map(r => r.pr_number),
    ['PR-004'],
  );
});
