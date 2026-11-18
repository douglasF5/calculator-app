import { isFiniteNumber } from '../../lib/is-finite-number';

export const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export type Digit = (typeof digits)[number];

export const digitsNames = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] as const;
export type DigitName = (typeof digitsNames)[number];

export function isValidDigit(input: unknown): input is Digit {
  return isFiniteNumber(input) && digits.includes(input as Digit);
}

function isValidDigitName(input: unknown): input is DigitName {
  return typeof input === 'string' && digitsNames.includes((input as DigitName));
}

export function nameToDigit(name: DigitName) {
  // Run time precaution
  if (!isValidDigitName(name)) return null;
  const maybeIndex = digitsNames.findIndex(value => value === name);
  return maybeIndex >= 0 ? digits[maybeIndex] : null;
}

export function digitToName(digit: Digit) {
  // Run time precaution
  if (!isValidDigit(digit)) return null;
  return digitsNames[digit];
}

export function toValidDigit(input: unknown) {
  const result = Number(input);
  return isValidDigit(result) ? result : null;
}