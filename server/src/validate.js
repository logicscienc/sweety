export const SLOTS = ['fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];

export const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

export function isDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? '')) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

export function validateReading({ date, slot, value } = {}) {
  if (value === undefined || value === null || String(value).trim() === '') return 'Please enter a glucose value.';
  const n = Number(value);
  if (!Number.isInteger(n) || n < 40 || n > 600) return 'Value must be between 40 and 600 mg/dl.';
  if (!isDate(date)) return 'Please choose a valid date.';
  if (date > today()) return 'Date cannot be in the future.';
  if (!SLOTS.includes(slot)) return 'Please choose a time slot.';
  return null;
}