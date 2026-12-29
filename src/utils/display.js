// Fields that represent internal technical IDs or user ID references
// and should not be rendered to end users in lists, details, or reports.
const HIDDEN_ID_PATTERN = /^id$|_id$|_by$/i;

export const isHiddenField = key => HIDDEN_ID_PATTERN.test(String(key || ''));

export const filterVisibleKeys = keys => keys.filter(k => !isHiddenField(k));

export const filterVisibleEntries = entries => entries.filter(([k]) => !isHiddenField(k));
