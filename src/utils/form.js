export function applyLineFieldChange(line, field, value) {
  const next = { ...line, [field.name]: value };
  if (field.clearWhenEntered && Number(value) > 0) {
    next[field.clearWhenEntered] = 0;
  }
  return next;
}
