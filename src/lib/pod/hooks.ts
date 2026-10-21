import { useRef, useSyncExternalStore } from 'react';
import { createPod, type Pod } from '../pod/pod';

/** Accesses the value inside the pod as reactive state. */
export function usePodValue<S>(pod: Pod<S>) {
  return useSyncExternalStore(
    (callback) => pod.onUpdate(callback),
    () => pod.value,
    () => pod.value
  );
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