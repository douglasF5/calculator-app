import { isObject } from './is-object';

/** It represents result object, which is a regular object with an `ok` propety that can be used for for type discrimination. */
export type Result<Ok extends boolean, Value extends object = {}> = { readonly ok: Ok; } & Value;
export const okProperty = 'ok';

/** It represents a result object with mostly unknown shape. */
type BaseResult = Result<boolean, Record<PropertyKey, unknown>>;

/** Wraps a value in a result object. */
export function wrapInResult<Ok extends boolean, Value>(ok: Ok, input: Value): Result<Ok, { content: Value; }> {
  return {
    [okProperty]: ok,
    content: input
  };
}

/** It creates an object with only the ok property. */
export function createResult<Ok extends boolean>(ok: Ok): Result<Ok> {
  return { [okProperty]: ok } as const;
}

/** Checks if an object is a valid result object. */
export function isResult(input: unknown): input is BaseResult {
  return isObject(input)
    && Object.hasOwn(input, okProperty)
    && typeof (input as BaseResult)?.[okProperty] === 'boolean';
}