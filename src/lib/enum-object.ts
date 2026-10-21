/**
 * An object used as an enum where each member's key and value are the same
 * string literal.
 */
export type EnumObject<T extends readonly string[]> = {
  [K in T[number]]: K;
};

/**
 * Extracts the members of an enum object (keys and values must be the same).
 */
export type EnumObjectMember<E extends EnumObject<readonly string[]>> = keyof E;

/**
 * Creates a plain object to be used as an enum where each member's key and
 * value are the same. The resulting object is frozen to prevent its members from being
 * modified at runtime.
 */
export function createEnumObject<const T extends readonly string[]>(
  values: T,
): EnumObject<T> {
  return Object.freeze(Object.fromEntries(
    values.map((value) => [value, value]),
  )) as EnumObject<T>;
}