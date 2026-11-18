import { breakConstant, type BreakConstant } from './break-constant';

/** Iterates over own properties of an object without creating intermediate data structures. */
export function forEachOwnProperty<O extends object>(input: O, callback: (key: keyof O) => void | BreakConstant) {
  for (const key in input) {
    if (Object.hasOwn(input, key)) {
      // Since the breakConstant object is expected to be used as a global constant, it's fine to compare by reference here. The callback must return a reference to the same constant to break out of the loop
      if (callback(key) === breakConstant) break;
    }
  }
}