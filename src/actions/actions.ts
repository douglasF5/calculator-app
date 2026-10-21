import { useEffect } from 'react';
import { isNullish } from '../lib/is-nullish';
import { calculateSymbol, decimalSeparator, inputMethods, type DecimalSeparator, type InputMethod } from '../model/model';
import { toValidDigit, type Digit } from '../model/digits';
import { isOperatorSymbol, isOperatorSymbolReplacement, operatorsSymbols, toOperatorName, withCharacterReplacement, type OperatorName } from '../model/operators';
import { keyPressedPod } from '../components/key-pad/state';
import { currentNumberContainsDecimalSeparator, defaultPreviewValue, previewPod } from '../components/preview-area/state';
import { toKeyDescriptor, type KeyDescriptor } from '../components/key-pad/model';

// Actions
export const actions = {
  clearAll: (_inputMethod: InputMethod) => void previewPod.set(defaultPreviewValue),
  delete: (_inputMethod: InputMethod) => {
    if (previewPod.value === defaultPreviewValue) return;
    if (previewPod.value.length === 1) {
      previewPod.set(defaultPreviewValue);
      return;
    }
    previewPod.set(previewPod.value.slice(0, -1));
  },
  flipSign: (_inputMethod: InputMethod) => {},
  calculate: (_inputMethod: InputMethod) => void previewPod.set(defaultPreviewValue),
  inputDigit: (digit: Digit, _inputMethod: InputMethod) => {
    if (previewPod.value === defaultPreviewValue) {
      previewPod.set(String(digit));
      return;
    };

    previewPod.set(previewPod.value + String(digit));
  },
  inputDecimalSeparator: (character: DecimalSeparator, _inputMethod: InputMethod) => {
    // Case: current number segment already contains a decimal separator, e.g. "3x2,222"
    if (!currentNumberContainsDecimalSeparator(previewPod.value)) return;

    // Case: last character is an operator
    if (isOperatorSymbol(previewPod.value.at(-1))
      || isOperatorSymbolReplacement(previewPod.value.at(-1))
    ) {
      previewPod.set(previewPod.value + `0${decimalSeparator}`);
      return;
    }

    // Case: last character is a decimal separator
    if (previewPod.value.at(-1) === decimalSeparator) return;

    // Case: last character is something else
    previewPod.set(previewPod.value + character);
  },
  inputOperator: (operatorName: OperatorName, _inputMethod: InputMethod) => {
    // Step: get replacement symbols for some operators or fallback to the original operator symbol. Character replacement is only used in the preview area, the original operator symbol can still be easily looked up.
    const operatorSymbol = withCharacterReplacement(operatorName) ?? operatorsSymbols[operatorName];

    // Case: last character is an operator
    if (isOperatorSymbol(previewPod.value.at(-1))
      || isOperatorSymbolReplacement(previewPod.value.at(-1))
    ) {
      previewPod.set(previewPod.value.slice(0, -1) + operatorSymbol);
      return;
    }

    // Case: last character is something else
    previewPod.set(previewPod.value + operatorSymbol);
  },
};

// Event handlers
export function dispatchActionForKeyDescriptor(keyDescriptor: KeyDescriptor, inputMethod: InputMethod) {
  // Logging for debug purposes
  console.log(keyDescriptor.name, 'input via:', inputMethod);

  switch (keyDescriptor.action) {
    case 'clearAll':
    case 'delete':
    case 'flipSign':
    case 'calculate':
      actions[keyDescriptor.action](inputMethod);
      break;
    case 'inputDigit':
      actions[keyDescriptor.action](keyDescriptor.value, inputMethod);
      break;
    case 'inputDecimalSeparator':
      actions[keyDescriptor.action](keyDescriptor.value, inputMethod);
      break;
    case 'inputOperator':
      actions[keyDescriptor.action](keyDescriptor.name, inputMethod);
      break;
  }
}

export function dispatchActionForKeyboardInput(keyString: string, inputMethod: InputMethod) {
  // Case: key down event
  if (inputMethod === 'keyDown') {
    const maybeKeyDescriptor = toKeyDescriptor(keyString);

    // Step: handle the key pressed state
    if (!isNullish(maybeKeyDescriptor)) {
      keyPressedPod.set(maybeKeyDescriptor.name);
    }
    return;
  }

  // Case: key up event
  // Step: handle the key pressed state
  keyPressedPod.set(null);

  // Step: try to parse as digit
  const maybeDigit = toValidDigit(keyString);
  if (!isNullish(maybeDigit)) {
    actions.inputDigit(maybeDigit, inputMethod);
    return;
  };

  // Step: try to parse as operator
  const maybeOperator = toOperatorName(keyString);
  if (!isNullish(maybeOperator)) {
    actions.inputOperator(maybeOperator, inputMethod);
    return;
  };

  // Step: other keys
  if (keyString === decimalSeparator) {
    actions.inputDecimalSeparator(decimalSeparator, inputMethod);
    return;
  }

  if (keyString === calculateSymbol || keyString === 'Enter') {
    actions.calculate(inputMethod);
    return;
  }

  if (keyString === 'Backspace' || keyString === 'Delete') {
    actions.delete(inputMethod);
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