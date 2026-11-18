import { isString } from './is-string';

/** Joins string values with a separator in between. It ignores empty strings and non-string values. */
export function joinStrings(separator: string, ...input: unknown[]) {
  let $result = '';
  // == input is empty
  if (input.length === 0) return $result;
  // == there are values
  // - iterate over the elements in the input
  input.forEach(element => {
    // == value is not a string or it's an empty string – ignore it
    if (!isString(element) || element === '') return;
    // == value is string – append
    // == result is an emtpy string
    if ($result === '') {
      $result = element;
      return;
    }
    // == subsequent elements
    $result = $result + separator + element;
  });
  return $result;
}