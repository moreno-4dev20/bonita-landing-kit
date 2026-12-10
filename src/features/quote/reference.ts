const ORDER_REFERENCE_PREFIX = 'ORC';
const ORDER_REFERENCE_REGEX = /^ORC-\d{8}-[0-9A-Z]{4}$/;
const BASE36_RADIX = 36;
const RANDOM_SUFFIX_LENGTH = 4;
const RANDOM_SUFFIX_SPACE = BASE36_RADIX ** RANDOM_SUFFIX_LENGTH;

export interface GenerateOrderReferenceOptions {
  date?: Date;
  random?: () => number;
}

export function formatReferenceDate(date: Date = new Date()): string {
  const year = String(date.getFullYear());
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

export function generateOrderReference(options: GenerateOrderReferenceOptions = {}): string {
  const date = options.date ?? new Date();
  const random = options.random ?? Math.random;

  const rawRandom = random();
  const boundedRandom = Number.isFinite(rawRandom)
    ? Math.min(0.999999999, Math.max(0, rawRandom))
    : 0;
  const suffixNumber = Math.floor(boundedRandom * RANDOM_SUFFIX_SPACE);
  const suffix = suffixNumber
    .toString(BASE36_RADIX)
    .toUpperCase()
    .padStart(RANDOM_SUFFIX_LENGTH, '0');

  return `${ORDER_REFERENCE_PREFIX}-${formatReferenceDate(date)}-${suffix}`;
}

export function isValidOrderReference(reference: string): boolean {
  return ORDER_REFERENCE_REGEX.test(reference.trim());
}
