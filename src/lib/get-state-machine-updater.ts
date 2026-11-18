import { isNullish } from './is-nullish';

/** It describes the transitions for a simple state machine. */
export type TransitionsDescriptor<State extends string, Input extends string> = Record<State, Partial<Record<Input, State>> | null>;

/** Helper type for extracting the input values from the infered shape of a transitions object. */
export type MachineInputFrom<T extends object> = keyof NonNullable<T[keyof T]>;

/** It calculates state transitions based on the transitions descriptor passed into it. */
export function getNextStateMachineState<State extends string, Input extends string>(
  transitions: TransitionsDescriptor<State, Input>,
  currentState: State,
  input: Input
) {
  const maybeInputMap = transitions?.[currentState];
  if (isNullish(maybeInputMap)) return;

  const maybeNextState: State | undefined = maybeInputMap?.[input];
  if (isNullish(maybeNextState)) return;

  return maybeNextState;
}

/** It returns a function that can be used to update state when transitions occur. */
export function getStateMachineUpdater<State extends string, Input extends string>(
  transitions: TransitionsDescriptor<State, Input>,
  onTransition: (nextState: State, input: Input) => void,
  getState: () => State
) {
  return (input: Input) => {
    const maybeNextState = getNextStateMachineState(transitions, getState(), input);
    if (isNullish(maybeNextState)) return false;
    onTransition(maybeNextState, input);
    return true;
  };
}