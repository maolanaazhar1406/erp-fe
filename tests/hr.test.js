import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatMinutes,
  payrollRunActions,
  payrollStatusLabel,
  leaveStatusLabel,
  timesheetStatusLabel,
} from '../src/utils/hr.js';
import { resources, permFor } from '../src/config/resources.js';

test('formatMinutes formats hours and minutes', () => {
  assert.equal(formatMinutes(0), '0 menit');
  assert.equal(formatMinutes(45), '45 menit');
  assert.equal(formatMinutes(60), '1 jam');
  assert.equal(formatMinutes(95), '1 jam 35 menit');
  assert.equal(formatMinutes(-5), '0 menit');
});

test('payroll run action state machine is explicit per status', () => {
  assert.deepEqual(payrollRunActions('draft'), ['calculate']);
  assert.deepEqual(payrollRunActions('calculated'), ['calculate', 'approve']);
  assert.deepEqual(payrollRunActions('approved'), ['disburse']);
  assert.deepEqual(payrollRunActions('paid'), []);
  assert.deepEqual(payrollRunActions('unknown'), []);
});

test('HR status labels are human readable and fall back safely', () => {
  assert.equal(payrollStatusLabel('paid'), 'Dibayar (Simulasi)');
  assert.equal(payrollStatusLabel('draft'), 'Draft');
  assert.equal(leaveStatusLabel('pending'), 'Menunggu');
  assert.equal(leaveStatusLabel('approved'), 'Disetujui');
  assert.equal(timesheetStatusLabel('finalized'), 'Final');
  assert.equal(payrollStatusLabel(''), '-');
});

test('HR resources map to fine-grained HR permissions', () => {
  assert.equal(permFor('hr-workers', 'read'), 'hr:employees:read');
  assert.equal(permFor('hr-workers', 'create'), 'hr:employees:create');
  assert.equal(permFor('hr-departments', 'read'), 'hr:organization:read');
  assert.equal(permFor('hr-departments', 'delete'), 'hr:organization:manage');
  assert.equal(permFor('hr-pay-components', 'update'), 'hr:payroll:manage');
  assert.equal(permFor('hr-compensations', 'delete'), 'hr:payroll:manage');
  assert.equal(resources['hr-payslips'].perms.read, 'hr:payroll:read');
});
