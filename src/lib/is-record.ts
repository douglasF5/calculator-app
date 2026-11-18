import { breakConstant } from './break-constant';
import { forEachOwnProperty } from './for-each-own-property';
import { isHollowObject } from './is-hollow-object';
import type { TypePredicate } from './type-predicate';

/** It represents the most loose shape of a record. */
export type BaseRecord = Record<PropertyKey, unknown>;

/** Checks whether a value is an object that conforms to the BaseRecord type. */
export function isRecord(input: unknown): input is BaseRecord {
  return !isHollowObject(input);
}

/** Checks if a value conforms to a given Record shape. */
export function isRecordOf<K extends PropertyKey, V>(input: unknown, keyPredicate: TypePredicate<K>, valuePredicate: TypePredicate<V>): input is Record<K, V> {
  // - check if input is an object
  if (!isRecord(input)) return false;

  // - iterates over own keys and check if keys and values pass type predicates
  let $allPassed = true;
  forEachOwnProperty(input, (key) => {
    // returning early from within the callback is similar to using `continue` in a loop
    if (keyPredicate(key) && valuePredicate((input as BaseRecord)?.[key])) return;
    $allPassed = false;
    // returning a reference to the break constant causes the internal loop of this for each function to short circuit
    return breakConstant;
  });

  return $allPassed;
}