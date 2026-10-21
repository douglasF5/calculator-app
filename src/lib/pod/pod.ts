import { Emitter, type ArgsFrom, type CallbackWith } from '../emitter/emitter';

type ComputeNextStateFunction<S> = (currentState: S) => S;

/** Creates light-weight state stores. */
export class Pod<S> {
  #value: S;
  #emitter: Emitter<S>;

  constructor(input: S) {
    this.#value = input;
    this.#emitter = new Emitter<S>();
  }

  /** Read the state inside the pod. */
  get value() {
    return this.#value;
  }

  /** Update the state inside the pod. */
  set(input: S | ComputeNextStateFunction<S>) {
    const newState = typeof input === 'function' ? (input as ComputeNextStateFunction<S>)(this.#value) : input;

    if (Object.is(newState, this.#value)) return;

    this.#value = newState;
    this.#emitter.emit(...([newState] as ArgsFrom<S>));
  }

  /** Register a callback function that will run when the state changes. */
  onUpdate(callback: CallbackWith<S>) {
    return this.#emitter.onEmit(callback);
  }
}

/** Creates light-weight state stores. */
export function createPod<S>(initialState: S): Pod<S> {
  return new Pod(initialState);
}