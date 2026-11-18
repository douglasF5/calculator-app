/** Stateful function for keeping count of loop iterations and stop when the limit is reached. */
export function getSyncLoopGuard(maxLimit = 100) {
  let $iterationCount = 0;
  return {
    shouldStop: () => {
      $iterationCount++;
      return $iterationCount > maxLimit;
    },
    reset: () => {
      $iterationCount;
    }
  };
}