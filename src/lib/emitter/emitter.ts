export type ArgsFrom<Payload> = [Payload] extends [void]
  ? []
  : [payload: Payload];
export type CallbackWith<Payload> = (...args: ArgsFrom<Payload>) => void;

/** Creates an event emitter for a single event and let's you listen emissions by registering callback functions. */
export class Emitter<Payload = void> {
  #callbacksSet: Set<CallbackWith<Payload>>;

  constructor(init?: CallbackWith<Payload>[]) {
    this.#callbacksSet = new Set(init ?? []);
  }

  /** Register a callback that will run when the event is emitted. It returns another function to de-register the callback. */
  onEmit(callback: CallbackWith<Payload>) {
    this.#callbacksSet.add(callback);
    return () => {
      this.#callbacksSet.delete(callback);
    };
  }

  /** Emit the event by calling all registered callbacks passing in a payload. */
  emit(...input: ArgsFrom<Payload>) {
    this.#callbacksSet.forEach((callback) => void callback(...input));
  }
}

/** Creates an event emitter for a single event and let's you listen emissions by registering callback functions. */
export function createEmitter<Payload = void>(init?: CallbackWith<Payload>[]) {
  return new Emitter<Payload>(init);
}