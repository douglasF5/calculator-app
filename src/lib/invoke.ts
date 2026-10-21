/**
 * It runs your anonymous function and returns the result for later use. Useful for creating a new function context to run additional logic and return the result.
 */
export function invoke<ReturnType>(callback: () => ReturnType) {
  return callback();
}
