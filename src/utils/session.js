export const DEFAULT_IDLE_MINUTES = 15;
export const DEFAULT_WARNING_SECONDS = 60;
export const TOKEN_REFRESH_LEAD_MS = 60 * 1000;

export const SESSION_ACTIVITY_KEY = 'erp_session_activity';
export const SESSION_LOGOUT_KEY = 'erp_session_logout';

export function parseIdleTimeoutMs(rawMinutes) {
  const n = Number(rawMinutes);
  const minutes = rawMinutes !== '' && rawMinutes !== undefined && rawMinutes !== null && Number.isFinite(n) && n > 0
    ? n
    : DEFAULT_IDLE_MINUTES;
  return Math.round(minutes * 60 * 1000);
}

export function getWarningLeadMs(idleTimeoutMs, warningSeconds = DEFAULT_WARNING_SECONDS) {
  const lead = warningSeconds * 1000;
  return Math.min(lead, Math.floor(idleTimeoutMs / 2));
}

export function getTokenExpiryMs(user) {
  const exp = Number(user?.exp);
  return Number.isFinite(exp) && exp > 0 ? exp * 1000 : null;
}

export function isTokenExpired(user, now = Date.now()) {
  const expMs = getTokenExpiryMs(user);
  return expMs !== null && expMs <= now;
}

export function shouldRefreshToken(user, now = Date.now(), leadMs = TOKEN_REFRESH_LEAD_MS) {
  const expMs = getTokenExpiryMs(user);
  if (expMs === null) return false;
  return expMs > now && expMs - now <= leadMs;
}

export function getSessionStatus({
  lastActivity,
  tokenExpiryMs = null,
  idleTimeoutMs = DEFAULT_IDLE_MINUTES * 60 * 1000,
  warningLeadMs = getWarningLeadMs(idleTimeoutMs),
  now = Date.now(),
}) {
  if (tokenExpiryMs !== null && tokenExpiryMs <= now) {
    return { expired: true, reason: 'token_expired', remainingMs: 0, warning: false };
  }

  const idleDeadline = lastActivity + idleTimeoutMs;
  const remainingMs = Math.max(0, idleDeadline - now);

  if (remainingMs <= 0) {
    return { expired: true, reason: 'idle', remainingMs: 0, warning: false };
  }

  return {
    expired: false,
    reason: null,
    remainingMs,
    warning: remainingMs <= warningLeadMs,
  };
}

export function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
