import type { TypePredicate } from './type-predicate';

/** It represents the most loose shape of an array. */
export type BaseArray = Array<unknown>;

/** Checks whether a value is an array object instantiated directly from the Array class. */
export function isArray(input: unknown): input is BaseArray {
  return input instanceof Array && Object.getPrototypeOf(input) === Array.prototype;
}

/** Checks if a value is an array and its containing elements conform to a specific type. */
export function isArrayOf<T>(input: unknown, predicate: TypePredicate<T>): input is Array<T> {
  return isArray(input) && input.every(predicate);
}