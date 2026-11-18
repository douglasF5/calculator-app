import { createEnumObject, type EnumObjectMember } from '../lib/enum-object';
import { getStateMachineUpdater, type TransitionsDescriptor } from '../lib/get-state-machine-updater';
import { createPod } from '../lib/pod/pod';
import { stateMachineLog } from '../log';
import { printUiLog } from '../ui-logger/actions';

export const inputStates = createEnumObject(['default', 'composing', 'result', 'exception']);
export type InputState = EnumObjectMember<typeof inputStates>;

const inputStateTransitions: TransitionsDescriptor<InputState, InputState> = {
  default: { composing: inputStates.composing, result: inputStates.result },
  composing: {
    default: inputStates.default,
    result: inputStates.result,
    exception: inputStates.exception
  },
  result: {
    default: inputStates.default,
    composing: inputStates.composing,
  },
  exception: { default: inputStates.default },
};

export const $stateMachinePod = createPod<{ previous: InputState | null; current: InputState; }>({ previous: null, current: inputStates.default });

export let $inputMachineState = inputStates.default as InputState;
export const toNextState = getStateMachineUpdater(
  inputStateTransitions,
  nextState => {
    stateMachineLog.log($inputMachineState, nextState);

    $stateMachinePod.value.previous = $inputMachineState;
    $stateMachinePod.value.current = nextState;
    $stateMachinePod.notify();

    $inputMachineState = nextState;
  },
  () => $inputMachineState
);