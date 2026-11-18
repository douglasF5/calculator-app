import { useCallback, useState } from 'react';

const maxCount = 150;

/** It returns a function for triggering component re-renders. By default, the internal state count resets after 150 state updates. */
export function useRerenderTrigger() {
  const [, setFlag] = useState(0);
  return useCallback(() => setFlag(f => f <= maxCount ? f + 1 : 0), [setFlag]);
}