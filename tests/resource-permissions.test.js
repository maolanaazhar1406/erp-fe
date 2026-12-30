import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resources,
  permFor,
  statusPermFor,
  canEditResourceRow,
  canDeleteResourceRow,
} from '../src/config/resources.js';
import {
  statusLabel,
  isTerminalStatus,
  statusChangeDialog,
} from '../src/utils/approval.js';

test('transaction resources expose update/remove flags and printable support', () => {
  const keys = [
    'accounts',
    'purchase-orders',
    'goods-receipts',
    'purchase-returns',
    'sales-orders',
    'sales-returns',
    'journal-entries',
    'payments',
    'return-refunds',
    'opening-balance',
  ];
  for (const key of keys) {
    assert.equal(resources[key].update, true, `${key} should support update`);
    assert.equal(resources[key].remove, true, `${key} should support remove`);
  }
  const printable = [
    'purchase-orders', 'sales-orders', 'goods-receipts', 'purchase-returns',
    'sales-returns', 'journal-entries', 'payments', 'return-refunds', 'opening-balance',
  ];
  for (const key of printable) {
    assert.equal(resources[key].printable, true, `${key} should be printable`);
  }
});

test('return/payment approval uses dedicated approve permissions', () => {
  assert.equal(statusPermFor('purchase-returns'), 'purchases:approve');
  assert.equal(statusPermFor('sales-returns'), 'sales:approve');
  assert.equal(statusPermFor('payments'), 'finance:approve');
  assert.equal(statusPermFor('purchase-orders'), 'purchases:update');
  assert.equal(permFor('purchase-orders', 'delete'), 'purchases:delete');
  assert.equal(permFor('sales-returns', 'delete'), 'sales:delete');
});

test('status gating allows editing/deleting only in editable statuses', () => {
  const po = resources['purchase-orders'];
  assert.deepEqual(po.statuses, ['confirmed', 'cancelled']);
  assert.deepEqual(resources['sales-orders'].statuses, ['confirmed', 'delivered', 'cancelled']);
  assert.equal(canEditResourceRow(po, { status: 'draft' }), true);
  assert.equal(canEditResourceRow(po, { status: 'confirmed' }), false);
  assert.equal(canDeleteResourceRow(po, { status: 'draft' }), true);
  assert.equal(canDeleteResourceRow(po, { status: 'cancelled' }), true);
  assert.equal(canDeleteResourceRow(po, { status: 'received' }), false);

  const pr = resources['purchase-returns'];
  assert.equal(canEditResourceRow(pr, { status: 'pending' }), true);
  assert.equal(canDeleteResourceRow(pr, { status: 'pending' }), true);
  assert.equal(canEditResourceRow(pr, { status: 'approved' }), false);
  assert.equal(canDeleteResourceRow(pr, { status: 'rejected' }), false);
});

test('system-generated journal entries cannot be edited or deleted', () => {
  const je = resources['journal-entries'];
  assert.equal(canEditResourceRow(je, { reference_type: 'manual' }), true);
  assert.equal(canDeleteResourceRow(je, { reference_type: 'manual' }), true);
  assert.equal(canEditResourceRow(je, { reference_type: '' }), true);
  assert.equal(canEditResourceRow(je, { reference_type: 'goods_receipt' }), false);
  assert.equal(canDeleteResourceRow(je, { reference_type: 'payment' }), false);
  assert.equal(resources['goods-receipts'].update, true);
  assert.equal(canEditResourceRow(resources['goods-receipts'], { id: 1 }), true);
});

test('payment and return refund identity fields are locked on edit', () => {
  const payment = resources.payments;
  for (const name of ['payment_type', 'reference_id', 'amount', 'account_id']) {
    assert.equal(payment.fields.find(f => f.name === name)?.lockOnEdit, true, `${name} must be locked`);
  }
  assert.deepEqual(payment.statuses, ['approved']);
  assert.deepEqual(payment.editableStatuses, ['pending']);
  assert.deepEqual(payment.deletableStatuses, ['pending']);
  assert.equal(statusPermFor('payments'), 'finance:approve');
  assert.equal(canEditResourceRow(payment, { status: 'pending' }), true);
  assert.equal(canEditResourceRow(payment, { status: 'approved' }), false);
  assert.equal(canDeleteResourceRow(payment, { status: 'pending' }), true);
  assert.equal(canDeleteResourceRow(payment, { status: 'approved' }), false);
  const refund = resources['return-refunds'];
  for (const name of ['return_type', 'reference_id']) {
    assert.equal(refund.fields.find(f => f.name === name)?.lockOnEdit, true, `${name} must be locked`);
  }
  const grItems = resources['goods-receipts'].fields.find(f => f.name === 'items');
  assert.equal(grItems.lockOnEdit, true);
  assert.equal(grItems.fields.find(f => f.name === 'quantity_received')?.lockOnEdit, true);
});

test('approval helpers label statuses and build approval dialogs', () => {
  assert.equal(statusLabel('pending'), 'Menunggu persetujuan');
  assert.equal(statusLabel('approved'), 'Disetujui');
  assert.equal(statusLabel('custom'), 'custom');
  assert.equal(isTerminalStatus('approved'), true);
  assert.equal(isTerminalStatus('rejected'), true);
  assert.equal(isTerminalStatus('pending'), false);

  const approve = statusChangeDialog('pending', 'approved', 'Retur Pembelian PR-1');
  assert.equal(approve.title, 'Setujui dokumen?');
  assert.equal(approve.confirmText, 'Setujui');
  assert.match(approve.message, /approved/);

  const reject = statusChangeDialog('pending', 'rejected', 'Retur Pembelian PR-1');
  assert.equal(reject.title, 'Tolak retur?');
  assert.equal(reject.danger, true);
  assert.match(reject.message, /rejected/);

  const generic = statusChangeDialog('draft', 'confirmed', 'Purchase Order PO-1');
  assert.equal(generic.title, 'Ubah status?');
});
