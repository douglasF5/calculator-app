/** Checks if a value is an object. It exludes null, but includes all other types of objects. */
export function isObject(
  value: unknown
): value is object {
  return typeof value === 'object' && value !== null;
}