/** It represents a union type of null and undefined. */
export type Nullish = null | undefined;

/** Checks if a value is null or undefined. */
export function isNullish(value: unknown): value is Nullish {
  return value === undefined || value === null;
}
