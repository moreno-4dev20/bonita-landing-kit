import { describe, it, expect } from 'vitest';
import {
  formatReferenceDate,
  generateOrderReference,
  isValidOrderReference,
} from '@/features/quote/reference';

describe('order reference generator', () => {
  it('formats local date as AAAAMMDD and generates deterministic ORC-AAAAMMDD-XXXX', () => {
    const date = new Date(2026, 11, 4, 15, 30, 0);
    expect(formatReferenceDate(date)).toBe('20261204');

    const minRef = generateOrderReference({ date, random: () => 0 });
    expect(minRef).toBe('ORC-20261204-0000');
    expect(isValidOrderReference(minRef)).toBe(true);

    const maxRef = generateOrderReference({ date, random: () => 0.999999999 });
    expect(maxRef).toBe('ORC-20261204-ZZZZ');
    expect(isValidOrderReference(maxRef)).toBe(true);
  });

  it('validates reference format strictly', () => {
    expect(isValidOrderReference('ORC-20261204-K3F9')).toBe(true);
    expect(isValidOrderReference('ORC-20261204-k3f9')).toBe(false);
    expect(isValidOrderReference('ORC-2026124-K3F9')).toBe(false);
    expect(isValidOrderReference('PED-20261204-K3F9')).toBe(false);
    expect(isValidOrderReference('')).toBe(false);
  });
});
