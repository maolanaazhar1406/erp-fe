import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_IDLE_MINUTES,
  formatCountdown,
  getSessionStatus,
  getTokenExpiryMs,
  getWarningLeadMs,
  isTokenExpired,
  parseIdleTimeoutMs,
  shouldRefreshToken,
} from '../src/utils/session.js';

test('parseIdleTimeoutMs uses valid positive minutes and falls back to default', () => {
  assert.equal(parseIdleTimeoutMs('10'), 10 * 60 * 1000);
  assert.equal(parseIdleTimeoutMs('0.5'), 30 * 1000);
  assert.equal(parseIdleTimeoutMs(''), DEFAULT_IDLE_MINUTES * 60 * 1000);
  assert.equal(parseIdleTimeoutMs('0'), DEFAULT_IDLE_MINUTES * 60 * 1000);
  assert.equal(parseIdleTimeoutMs('-5'), DEFAULT_IDLE_MINUTES * 60 * 1000);
  assert.equal(parseIdleTimeoutMs('abc'), DEFAULT_IDLE_MINUTES * 60 * 1000);
  assert.equal(parseIdleTimeoutMs(undefined), DEFAULT_IDLE_MINUTES * 60 * 1000);
});

test('getWarningLeadMs caps warning window at half of idle timeout', () => {
  assert.equal(getWarningLeadMs(15 * 60 * 1000), 60 * 1000);
  assert.equal(getWarningLeadMs(30 * 1000), 15 * 1000);
});

test('token expiry helpers handle missing, active, near-expiry, and expired tokens', () => {
  const now = 1_000_000;
  assert.equal(getTokenExpiryMs(null), null);
  assert.equal(getTokenExpiryMs({}), null);
  assert.equal(getTokenExpiryMs({ exp: 1200 }), 1_200_000);

  assert.equal(isTokenExpired({ exp: 900 }, now), true);
  assert.equal(isTokenExpired({ exp: 1000 }, now), true);
  assert.equal(isTokenExpired({ exp: 1200 }, now), false);

  assert.equal(shouldRefreshToken({ exp: 1030 }, now, 60_000), true);
  assert.equal(shouldRefreshToken({ exp: 1200 }, now, 60_000), false);
  assert.equal(shouldRefreshToken({ exp: 999 }, now, 60_000), false);
});

test('getSessionStatus reports active, warning, idle expiry, and token expiry', () => {
  const idleTimeoutMs = 15 * 60 * 1000;
  const warningLeadMs = 60 * 1000;
  const lastActivity = 10_000_000;

  // Active
  const active = getSessionStatus({
    lastActivity,
    tokenExpiryMs: lastActivity + 30 * 60 * 1000,
    idleTimeoutMs,
    warningLeadMs,
    now: lastActivity + 5 * 60 * 1000,
  });
  assert.deepEqual(active, {
    expired: false,
    reason: null,
    remainingMs: 10 * 60 * 1000,
    warning: false,
  });

  // Warning window (45s left)
  const warn = getSessionStatus({
    lastActivity,
    tokenExpiryMs: lastActivity + 30 * 60 * 1000,
    idleTimeoutMs,
    warningLeadMs,
    now: lastActivity + idleTimeoutMs - 45_000,
  });
  assert.deepEqual(warn, {
    expired: false,
    reason: null,
    remainingMs: 45_000,
    warning: true,
  });

  // Idle expired
  const idleExp = getSessionStatus({
    lastActivity,
    tokenExpiryMs: lastActivity + 30 * 60 * 1000,
    idleTimeoutMs,
    warningLeadMs,
    now: lastActivity + idleTimeoutMs,
  });
  assert.deepEqual(idleExp, {
    expired: true,
    reason: 'idle',
    remainingMs: 0,
    warning: false,
  });

  // Token expired takes precedence over remaining idle time
  const tokExp = getSessionStatus({
    lastActivity,
    tokenExpiryMs: lastActivity + 1000,
    idleTimeoutMs,
    warningLeadMs,
    now: lastActivity + 1000,
  });
  assert.deepEqual(tokExp, {
    expired: true,
    reason: 'token_expired',
    remainingMs: 0,
    warning: false,
  });
});

test('formatCountdown formats milliseconds as MM:SS rounding up partial seconds', () => {
  assert.equal(formatCountdown(60_000), '01:00');
  assert.equal(formatCountdown(44_100), '00:45');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-5000), '00:00');
});
