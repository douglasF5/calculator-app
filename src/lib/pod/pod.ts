import { Emitter, type ArgsFrom, type CallbackWith } from '../emitter/emitter';

type ComputeNextStateFunction<S> = (currentState: S) => S;

/** Creates light-weight state stores. */
export class Pod<S> {
  #value: S;
  #emitter: Emitter<S>;

  // - set up pod
  constructor(input: S) {
    this.#value = input;
    this.#emitter = new Emitter<S>();
  }

  /** Read and write to the state inside the pod. */
  get value() { return this.#value; }
  set value(input: S) { this.#value = input; }

  /** Run subscribed callbacks with the current value. */
  notify() { this.#emitter.emit(...([this.#value] as ArgsFrom<S>)); }

  /** Register a callback function that will run upon calling the `notify()` method. */
  onUpdate(callback: CallbackWith<S>) { return this.#emitter.onEmit(callback); }

  /** Update the state and notify subscribers in one function call. */
  set(input: S | ComputeNextStateFunction<S>) {
    // - define new state
    const newState = typeof input === 'function' ? (input as ComputeNextStateFunction<S>)(this.#value) : input;
    // == state is the same as the current one
    if (Object.is(newState, this.#value)) return;
    // - set state and notify all subscribers
    this.#value = newState;
    this.notify();
  }
}

/** Creates light-weight state stores. */
export function createPod<S>(initialState: S): Pod<S> {
  return new Pod(initialState);
}