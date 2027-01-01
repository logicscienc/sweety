import { describe, it, expect } from 'vitest';
import { validateReading } from '../src/validate.js';
import { getRanges } from '../src/ranges.js';

const good = { date: '2026-01-15', slot: 'fasting', value: 110 };

describe('validateReading', () => {
  it('accepts the limits 40 and 600', () => {
    expect(validateReading({ ...good, value: 40 })).toBeNull();
    expect(validateReading({ ...good, value: 600 })).toBeNull();
  });
  it('rejects empty, decimal and out-of-range values', () => {
    expect(validateReading({ ...good, value: '' })).toBe('Please enter a glucose value.');
    for (const value of [39, 601, 100.5]) {
      expect(validateReading({ ...good, value })).toMatch(/between 40 and 600/);
    }
  });
  it('rejects a future date', () => {
    expect(validateReading({ ...good, date: '2999-01-01' })).toBe('Date cannot be in the future.');
  });
});

describe('getRanges', () => {
  it('handles the previous month across a year', () => {
    expect(getRanges('2026-01-15').monthly).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });
});