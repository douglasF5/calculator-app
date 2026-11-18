import { isEmptyArray } from './is-empty-array';
import { isObject } from './is-object';


/** Checks if an object is hollow: it has no own properties, keyed by string or symbols, enumerable or not. */
export function isHollowObject(input: unknown): input is object {
  return isObject(input) && isEmptyArray(Reflect.ownKeys(input));
}