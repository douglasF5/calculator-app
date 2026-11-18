/** Checks if a value is of type string. */
export function isString(input: unknown): input is string {
  return typeof input === 'string';
}