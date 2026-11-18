import { useEffect } from 'react';
import { actions } from './actions';
import { toKeyDescriptor, type KeyDescriptor } from './models/key-pad';
import { keyPressedPod } from './state';
import { createEnumObject, type EnumObjectMember } from '../lib/enum-object';
import { isNullish } from '../lib/is-nullish';
import { toValidDigit } from './models/digits';
import { calculateSymbol, decimalSeparator } from './models/model';
import { findOperator, operatorNames, operatorsSymbols } from './models/operators';
import { inputLog } from '../log';
import { $isHistoryPanelOpenPod } from '../history/state';

export const inputMethods = createEnumObject(['click', 'keyDown', 'keyUp']);
export type InputMethod = EnumObjectMember<typeof inputMethods>;

export function dispatchActionForKeyDescriptor(keyDescriptor: KeyDescriptor, inputMethod: InputMethod) {
  // Logging for debug purposes
  inputLog.info(keyDescriptor.name, 'input via:', inputMethod);

  switch (keyDescriptor.action) {
    case 'clearAll':
    case 'delete':
    case 'flipSign':
    case 'calculate':
      actions[keyDescriptor.action]();
      break;
    case 'inputDigit':
      actions[keyDescriptor.action](keyDescriptor.value);
      break;
    case 'inputDecimalSeparator':
      actions[keyDescriptor.action](keyDescriptor.value);
      break;
    case 'inputPercentOperator':
      actions[keyDescriptor.action](keyDescriptor.value);
      break;
    case 'inputOperator':
      actions[keyDescriptor.action](keyDescriptor.name);
      break;
  }
}

export function dispatchActionForKeyboardInput(keyString: string, inputMethod: InputMethod) {
  // Case: key down event
  if (inputMethod === 'keyDown') {
    const maybeKeyDescriptor = toKeyDescriptor(keyString);

    // Step: handle the key pressed state
    if (!isNullish(maybeKeyDescriptor)) {
      // Logging for debug purposes
      inputLog.info(maybeKeyDescriptor.name, 'input via:', inputMethod);
      keyPressedPod.set(maybeKeyDescriptor.name);
    }

    return;
  }

  // Case: key up event
  // Step: handle the key pressed state
  keyPressedPod.set(null);

  // Case: digit
  const maybeDigit = toValidDigit(keyString);
  if (!isNullish(maybeDigit)) {
    actions.inputDigit(maybeDigit);
    return;
  };

  // Case: operators
  const maybeOperatorEntry = findOperator(entry => entry[1].value === keyString);
  if (!isNullish(maybeOperatorEntry)) {
    // Case: percent operator
    if (maybeOperatorEntry[0] === operatorNames.percent) {
      actions.inputPercentOperator(operatorsSymbols.percent.value);
      return;
    }

    // Case: remaining operators
    // Use the operator name here so the action can look up the appropriate symbol or symbol replacement
    actions.inputOperator(maybeOperatorEntry[0]);
    return;
  };

  // Case: decimal separator
  if (keyString === decimalSeparator) {
    actions.inputDecimalSeparator(decimalSeparator);
    return;
  }

  // Case: equals, enter
  if (keyString === calculateSymbol || keyString === 'Enter') {
    actions.calculate();
    return;
  }

  // Case: delete, backspace
  if (keyString === 'Backspace' || keyString === 'Delete') {
    actions.delete();
    return;
  }

  // Case: \
  if (keyString === "\\") {
    $isHistoryPanelOpenPod.set(!$isHistoryPanelOpenPod.value);
    return;
  }
}

export function useKeyboardKeys() {
  useEffect(() => {
    const keyDownCallback = (event: KeyboardEvent) => void dispatchActionForKeyboardInput(event.key, inputMethods.keyDown);
    window.addEventListener('keydown', keyDownCallback);

    const keyUpCallback = (event: KeyboardEvent) => void dispatchActionForKeyboardInput(event.key, inputMethods.keyUp);
    window.addEventListener('keyup', keyUpCallback);

    return () => {
      window.removeEventListener('keydown', keyDownCallback);
      window.removeEventListener('keyup', keyUpCallback);
    };
  }, []);
}