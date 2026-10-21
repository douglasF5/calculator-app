import type { OptionalBrand } from './branded';

type FiniteNumberBrand = 'finiteNumber';

/** Checks if a value is a finite number. It excludes NaN, Infinity, and -Infinity. It can be used as a type guard and optionally branded. */
export function isFiniteNumber<B extends FiniteNumberBrand | void = void>(value: unknown): value is OptionalBrand<number, B> {
  return Number.isFinite(value);
}