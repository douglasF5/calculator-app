/** Iterate over object entries and map the values directly without creating an intermediate array. */
export function mapObjectToArray<T extends Record<string, unknown>, R>(
  object: T,
  callback: (key: keyof T, value: T[keyof T]) => R
): R[] {
  const $array: R[] = [];

  for (const key in object) {
    $array.push(callback(key, object[key]));
  }

  return $array;
}