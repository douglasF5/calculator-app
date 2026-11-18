import { isNullish } from './is-nullish';
import type { TypePredicate } from './type-predicate';
import type { BaseRecord } from './is-record';
import { isPlainObject } from './is-plain-object';
import type { Prettify } from './prettify';

/** It represents an object descriptor with mostly unknown shape. */
type BaseObjectShapeDescriptor = Readonly<Record<PropertyKey, TypePredicate<unknown>>>;

/** Mapping between type predicates and the values each function checks. */
export type ObjectShapeFromDescriptor<
  T extends BaseObjectShapeDescriptor,
  O extends keyof T = never
> = Prettify<{
  [K in keyof T as K extends O ? K : never]?: T[K] extends TypePredicate<infer U> ? U : never;
} & {
  [K in keyof T as K extends O ? never : K]: T[K] extends TypePredicate<infer U> ? U : never;
}>;

/** Checks if a value matches a give object shape described in terms of type predicates. */
export function matchesObjectShape<
  T extends BaseObjectShapeDescriptor,
  O extends keyof T = never
>(
  input: unknown,
  objectShapeDescriptor: T,
  optionalKeys?: Set<O>
): input is ObjectShapeFromDescriptor<T, O> {
  // == input is not an object
  if (!isPlainObject(input)) return false;

  // - get own property keys from shape
  const shapeKeys = Reflect.ownKeys(objectShapeDescriptor);

  // == there are no keys in the descriptor nor in the optional keys set, return
  if (shapeKeys.length === 0 && (isNullish(optionalKeys) || optionalKeys.size === 0)) return false;

  // - iterate over the keys of the shape object
  for (const key of shapeKeys) {
    // == key doesn't exist in input
    if (!Object.hasOwn(input, key)) {
      // == key is option, don't short circuit, continue
      if (optionalKeys?.has(key as O)) continue;
      // == key is required and it doesn't exist in input
      return false;
    }

    // == key exists in input
    // - get the current predicate
    const predicate = objectShapeDescriptor[key];

    // the value is being cast here to make TypeScript happy, but the runtime logic should be correct to produce the correct value
    const mbValue = (input as BaseRecord)?.[key];
    // - check if value from input pass predicate from shape
    if (predicate(mbValue)) continue;

    // - return false when a value doesn't pass the type guard
    return false;
  }

  return true;
}