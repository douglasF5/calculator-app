import { useEffect, useRef } from 'react';
import { createEmitter, type CallbackWith, type Emitter } from '../emitter/emitter';

/** Registers a callback that will run when the event is emitted. It de-registers the callback when the component unmounts. */
export function useEmitterCallback<Payload = void>(
  emitterInstance: Emitter<Payload>,
  callback: CallbackWith<Payload>
) {
  useEffect(() => emitterInstance.onEmit(callback), []);
}

/** Creates an emitter with a stable reference within the scope of a component. */
export function useEmitter<Payload = void>(init?: CallbackWith<Payload>[]) {
  // This pattern lazy initializes the ref by instantiating the emitter only when the ref is null, which is typically on the first render
  const emitterRef = useRef<Emitter<Payload> | null>(null);

  if (emitterRef.current === null) {
    emitterRef.current = createEmitter(init);
  }

  return emitterRef.current;
}