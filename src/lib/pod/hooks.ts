import { useEffect, useRef } from 'react';
import { createPod, type Pod } from '../pod/pod';
import { useRerenderTrigger } from '../use-rerender-trigger';

/** It binds a component so it can react to state changes. */
export function usePodBiding(...input: Pod<any>[]) {
  // - use an imperative rerender trigger to have more control and prevent react from biding directly to the pod
  const rerender = useRerenderTrigger();

  useEffect(() => {
    // - subscribe the rerender trigger to each pod
    const unsubscribeCallbacks = input.map(pod => pod.onUpdate(rerender));
    // - unsubscribe each pod when it unmounts
    return () => unsubscribeCallbacks.forEach(unsubscribe => unsubscribe());
  }, [rerender]);
}

/** Creates a pod with a stable reference within the scope of a component. */
export function usePod<S>(initialState: S) {
  // This pattern lazy initializes the ref by instantiating the pod only when the ref is null, which is typically on the first render
  const podRef = useRef<Pod<S> | null>(null);

  if (podRef.current === null) {
    podRef.current = createPod(initialState);
  }

  return podRef.current;
}