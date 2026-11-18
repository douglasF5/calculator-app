import { decimalSeparator, enclosedDecimalNumberCharacterRegex, getLastSeenToken, getLastSeenTokenRange, decimalNumberCharacterRegex, parentheses, uiErrorMessages, type DecimalSeparator, enclosedDecimalNumberRegex, numberFormatter } from './models/model';
import { type Digit } from './models/digits';
import { containsAtLeastOneOperator, isOperatorSymbol, isOperatorSymbolReplacement, operatorsSymbols, operatorSymbolRegex, withCharacterReplacement, type OperatorName, type OperatorSymbol } from './models/operators';
import { defaultPreviewValue, expressionSnapshotPod, previewPod } from './state';
import { tokenize } from './tokenizer';
import { validateSyntax } from './syntax-validator';
import { evaluateExpression } from './evaluator';
import { $inputMachineState, inputStates, toNextState } from './input-state-machine';
import { isNullish } from '../lib/is-nullish';
import { actionsLog } from '../log';
import { $selectedHistoryEntryPod } from '../history/state';
import { addEntry, resetEntrySelection } from '../history/actions';
import { printUiLog } from '../ui-logger/actions';

export const actions = {
  clearAll: () => {
    // - update state
    expressionSnapshotPod.set(null);
    previewPod.set(defaultPreviewValue);
    printUiLog({
      logType: 'info',
      type: 'clear',
      count: 1
    });

    // - update selected history entry if needed
    if (!isNullish($selectedHistoryEntryPod.value)) {
      $selectedHistoryEntryPod.set(null);
    }

    // - update state machine
    toNextState(inputStates.default);
  },
  delete: () => {
    printUiLog({
      logType: 'info',
      type: 'delete',
      count: 1
    });
    // - handle logic for each state
    // == Default, exception – no op
    if ($inputMachineState === inputStates.default || $inputMachineState === inputStates.exception) return;

    // == Result
    if ($inputMachineState === inputStates.result) {
      // - clean up snapshot
      expressionSnapshotPod.set(null);
      // - update selected history entry if needed
      if (!isNullish($selectedHistoryEntryPod.value)) {
        $selectedHistoryEntryPod.set(null);
      }
      // - update state machine
      toNextState(inputStates.composing);
    }

    // == Composing
    // == single character, reset it
    if (previewPod.value.length === 1) {
      previewPod.set(defaultPreviewValue);
      toNextState(inputStates.default);
      return;
    }

    // == multiple characters, remove last
    previewPod.set(previewPod.value.slice(0, -1));
  },
  flipSign: () => {
    // - handle logic for each state
    // == Default, exception – no op
    if ($inputMachineState === inputStates.default || $inputMachineState === inputStates.exception) return;

    // == Result
    if ($inputMachineState === inputStates.result) {
      // - reset expression snapshot
      expressionSnapshotPod.set(null);
      // == update selected history entry if needed
      if (!isNullish($selectedHistoryEntryPod.value)) {
        $selectedHistoryEntryPod.set(null);
      }
      // - update state machine
      toNextState(inputStates.composing);
      // Let it fall through so the flip sign logic below runs
    };

    // == Composing
    const maybeLastCharacter = previewPod.value.at(-1);

    // == no last character, no op
    if (isNullish(maybeLastCharacter)) return;

    // == last character is an operator, zero – no op
    if (isOperatorSymbol(maybeLastCharacter) || isOperatorSymbolReplacement(maybeLastCharacter) || maybeLastCharacter === String(0)) return;

    // - get last number segment
    const maybeLastNumberSegmentRange = getLastSeenTokenRange(previewPod.value, enclosedDecimalNumberCharacterRegex);

    // == last number segment doesn't exist
    if (isNullish(maybeLastNumberSegmentRange)) return;

    // - prepare last segment
    const [start, end] = maybeLastNumberSegmentRange;
    let $lastNumberSegment = previewPod.value.slice(start, end + 1);

    // == number segment is already enclosed, remove enclosing and unary operator
    if (enclosedDecimalNumberRegex.test($lastNumberSegment)) {
      $lastNumberSegment = $lastNumberSegment.replaceAll(/[()-]/g, '');
    } else {
      // == number segment is not enclosed, enclose it
      $lastNumberSegment = `${parentheses.left}${operatorsSymbols.subtraction.value}${$lastNumberSegment}${parentheses.right}`;
    }

    printUiLog({
      logType: 'info',
      type: 'flipSign',
      count: 1
    });
    previewPod.set(previewPod.value.slice(0, start) + $lastNumberSegment);
  },
  calculate: () => {
    // - handle logic for each state
    // == Default, exception – no op
    if ($inputMachineState === inputStates.default || $inputMachineState === inputStates.exception) return;

    // == Composing
    if ($inputMachineState === inputStates.composing) {
      // == expression doesn't contain any operator, no op
      if (!containsAtLeastOneOperator(previewPod.value)) return;

      // - get the last character
      const maybeLastCharacter = previewPod.value.at(-1);

      // == there's no last character
      if (isNullish(maybeLastCharacter)) return;

      // == last character is an operator, except the percent operator – no op
      if ((isOperatorSymbol(maybeLastCharacter) || isOperatorSymbolReplacement(maybeLastCharacter)) && maybeLastCharacter !== operatorsSymbols.percent.value) {
        return;
      }
      // Let it fall through so the evaluation logic below runs
    };

    let $expression = previewPod.value;

    // == Result
    if ($inputMachineState === inputStates.result) {
      // == snapshot is missing, reset it
      if (isNullish(expressionSnapshotPod.value)) {
        previewPod.set(defaultPreviewValue);
        toNextState(inputStates.default);
        return;
      }

      // - get last number segment from snapshot
      const maybeLastNumber = getLastSeenToken(expressionSnapshotPod.value, decimalNumberCharacterRegex);

      // - get last operator before the last number segment from snapshot
      const maybeLastOperator = getLastSeenToken(expressionSnapshotPod.value, operatorSymbolRegex);

      // == either token is unavailable, reset it
      if (isNullish(maybeLastNumber) || isNullish(maybeLastOperator)) {
        previewPod.set(defaultPreviewValue);
        toNextState(inputStates.default);
        return;
      }

      // - prepare expression: current result, last operator, last number segment
      $expression = `${previewPod.value}${maybeLastOperator}${maybeLastNumber}`;
      // Let it fall through so the evaluation logic below runs
    };

    // - evalute expression
    // - produce tokens
    const tokensResult = tokenize($expression);

    // == tokens are not valid
    if (!tokensResult.ok) {
      printUiLog({
        logType: 'info',
        type: 'evaluation',
        steps: {
          tokenization: false,
          syntaxCheck: null,
          evaluation: null
        }
      });
      printUiLog({
        logType: 'error',
        cause: tokensResult.cause,
        message: tokensResult.value
      });
      // >> debug log
      actionsLog.warn({
        stage: 'tokenization',
        result: tokensResult
      });
      // >> end debug log

      // - update state machine
      toNextState(inputStates.exception);

      expressionSnapshotPod.set(previewPod.value);
      previewPod.set(uiErrorMessages.invalidExpression);

      // - also reset history entry selection
      resetEntrySelection();
      return;
    }

    // - validate syntax
    // == syntax is not valid
    const syntaxValidationResult = validateSyntax(tokensResult.tokens);
    if (!syntaxValidationResult.ok) {
      printUiLog({
        logType: 'info',
        type: 'evaluation',
        steps: {
          tokenization: true,
          syntaxCheck: false,
          evaluation: null
        }
      });
      printUiLog({
        logType: 'error',
        cause: syntaxValidationResult.cause,
        message: syntaxValidationResult.value
      });
      // >> debug log
      actionsLog.warn({
        stage: 'syntax validation',
        result: syntaxValidationResult,
        tokens: tokensResult
      });
      // >> end debug log

      // - update state machine
      toNextState(inputStates.exception);

      expressionSnapshotPod.set(previewPod.value);
      previewPod.set(uiErrorMessages.invalidExpression);

      // - also reset history entry selection
      resetEntrySelection();
      return;
    }

    // - try to evaluate expression
    const calculationResult = evaluateExpression(tokensResult.tokens);

    // == result was successfully produced
    if (calculationResult.ok) {
      printUiLog({
        logType: 'info',
        type: 'evaluation',
        steps: {
          tokenization: true,
          syntaxCheck: true,
          evaluation: true
        }
      });

      // - update expression snapshot
      expressionSnapshotPod.set($expression);

      // - update preview
      previewPod.set(numberFormatter.format(calculationResult.content));

      // - add result to history
      addEntry(numberFormatter.format(calculationResult.content), $expression);

      // - update state machine
      toNextState(inputStates.result);
      return;
    }

    // - update state machine
    toNextState(inputStates.exception);

    // - also reset history entry selection
    resetEntrySelection();

    // == could not evaluate the expression
    printUiLog({
      logType: 'info',
      type: 'evaluation',
      steps: {
        tokenization: true,
        syntaxCheck: true,
        evaluation: false
      }
    });
    printUiLog({
      logType: 'error',
      cause: calculationResult.cause
    });
    // >> debug log
    actionsLog.warn({
      stage: 'expression evaluation',
      result: calculationResult,
      tokens: tokensResult
    });
    // >> end debug log

    expressionSnapshotPod.set(previewPod.value);

    // - display the appropriate error message on the UI based on all the possible exit causes I mapped out
    switch (calculationResult.cause) {
      case 'undefinedResult': {
        previewPod.set(uiErrorMessages.undefinedResult);
        break;
      }
      case 'invalidExpression': {
        previewPod.set(uiErrorMessages.invalidExpression);
        break;
      }
      case 'indeterminateResult': {
        previewPod.set(uiErrorMessages.indeterminateResult);
        break;
      }
      case 'failedToCalculateResult': {
        previewPod.set(uiErrorMessages.failedToCalculateResult);
        break;
      }
    }
  },
  inputDigit: (digit: Digit) => {
    printUiLog({
      logType: 'info',
      type: 'input',
      data: [{
        name: 'digit',
        value: digit
      }],
      count: 1
    });
    // - handle input for each state
    // == Default
    if ($inputMachineState === inputStates.default) {
      // Case: digit is the same as the default value, no op
      if (String(digit) === defaultPreviewValue) return;

      // == digit is anything else
      previewPod.set(String(digit));
      // - update state machine
      toNextState(inputStates.composing);
      return;
    }

    // == Composing
    if ($inputMachineState === inputStates.composing) {
      // - get last character
      const maybeLastCharacter = previewPod.value.at(-1);

      // == do nothing if there's no last character
      if (isNullish(maybeLastCharacter)) return;

      // == last character is the percent operator
      if (maybeLastCharacter === operatorsSymbols.percent.value) {
        // - append the multiplication operator before the digit to avoid an invalid expression with illegal syntax
        previewPod.set(previewPod.value + operatorsSymbols.multiplication.replacement + String(digit));
        return;
      }

      // == last character is something else
      previewPod.set(previewPod.value + String(digit));
      return;
    }

    // == Result, exception
    // - update state machine
    toNextState(inputStates.composing);
    // - reset expression snapshot
    expressionSnapshotPod.set(null);
    previewPod.set(String(digit));

    // - update selected history entry if needed
    if (!isNullish($selectedHistoryEntryPod.value)) {
      $selectedHistoryEntryPod.set(null);
    }
  },
  inputDecimalSeparator: (character: DecimalSeparator) => {
    printUiLog({
      logType: 'info',
      type: 'input',
      data: [{
        name: 'decimalSeparator',
        value: character
      }],
      count: 1
    });
    // - handle input for each state
    // == Default
    if ($inputMachineState === inputStates.default) {
      previewPod.set(previewPod.value + character);
      // - update state machine
      toNextState(inputStates.composing);
      return;
    }

    // == Composing
    if ($inputMachineState === inputStates.composing) {
      // Case: current number segment already has a decimal separator
      const maybeLastNumberSegment = getLastSeenToken(previewPod.value, decimalNumberCharacterRegex);
      if (!isNullish(maybeLastNumberSegment) && maybeLastNumberSegment.includes(decimalSeparator)) return;

      // Step: get last character
      const maybeLastCharacter = previewPod.value.at(-1);

      // Case: do nothing if there's no last character
      if (isNullish(maybeLastCharacter)) return;

      // Case: last character is the same as the input
      if (maybeLastCharacter === decimalSeparator) return;

      // Case: last character is an operator
      if (isOperatorSymbol(maybeLastCharacter)
        || isOperatorSymbolReplacement(maybeLastCharacter)
      ) {
        previewPod.set(previewPod.value + `0${decimalSeparator}`);
        return;
      }

      // Case: last character is something else
      previewPod.set(previewPod.value + character);
      return;
    }

    // == Result, exception
    // - update state machine
    toNextState(inputStates.composing);
    // - reset expression snapshot
    expressionSnapshotPod.set(null);
    previewPod.set(defaultPreviewValue + decimalSeparator);

    // - update selected history entry if needed
    if (!isNullish($selectedHistoryEntryPod.value)) {
      $selectedHistoryEntryPod.set(null);
    }
  },
  inputOperator: (operatorName: OperatorName) => {
    printUiLog({
      logType: 'info',
      type: 'input',
      data: [{
        name: 'operator',
        value: operatorName
      }],
      count: 1
    });
    // - get symbol replacements for some operators or fallback to the original operator symbol. Character replacement is only used in the preview area, the original operator symbol can still be easily looked up.
    const operatorSymbol = withCharacterReplacement(operatorName) ?? operatorsSymbols[operatorName].value;

    // - handle input for each state
    // == Default
    if ($inputMachineState === inputStates.default) {
      // - update machine state
      toNextState(inputStates.composing);

      // - operator is subtraction, replace last character
      if (operatorSymbol === operatorsSymbols.subtraction.value) {
        previewPod.set(operatorSymbol);
        return;
      }

      // - remaining operators, append operator
      previewPod.set(previewPod.value + operatorSymbol);
      return;
    }

    // == Composing
    if ($inputMachineState === inputStates.composing) {
      // == single minus character, reset it
      if (previewPod.value.length === 1 && previewPod.value.at(0) === operatorsSymbols.subtraction.value) {
        previewPod.set(defaultPreviewValue);
        toNextState(inputStates.default);
        return;
      }

      // == last character is an operator, replace it
      // - get last character
      const maybeLastCharacter = previewPod.value.at(-1);

      // - do nothing if there's no last character
      if (isNullish(maybeLastCharacter)) return;

      // == last character is the same as the input
      if (maybeLastCharacter === operatorSymbol) return;

      // == last character is an operator, except the percent operator, replace it
      if ((isOperatorSymbol(maybeLastCharacter) || isOperatorSymbolReplacement(maybeLastCharacter)) && maybeLastCharacter !== operatorsSymbols.percent.value) {
        previewPod.set(previewPod.value.slice(0, -1) + operatorSymbol);
        return;
      }

      // == last character is a decimal separtor
      if (maybeLastCharacter === decimalSeparator) {
        // Step: append a zero before the operator
        previewPod.set(previewPod.value + `0${operatorSymbol}`);
        return;
      }

      // == last character is something else, append it
      previewPod.set(previewPod.value + operatorSymbol);
      return;
    }

    // == Result
    if ($inputMachineState === inputStates.result) {
      // Step: update machine state
      toNextState(inputStates.composing);

      // Step: reset expression snapshot here
      expressionSnapshotPod.set(null);
      previewPod.set(previewPod.value + operatorSymbol);
      return;
    }

    // == Exception
    // - reset expression snapshot here
    expressionSnapshotPod.set(null);
    // - set to default value and append operator
    previewPod.set(defaultPreviewValue + operatorSymbol);
    toNextState(inputStates.composing);

    // - update selected history entry if needed
    if (!isNullish($selectedHistoryEntryPod.value)) {
      $selectedHistoryEntryPod.set(null);
    }
  },
  inputPercentOperator: (percentOperator: Extract<OperatorSymbol, '%'>) => {
    // - handle input for each state
    // == Default, composing
    if ($inputMachineState === inputStates.default || $inputMachineState === inputStates.composing) {
      // == last character is an operator, replace it
      // - get last character
      const maybeLastCharacter = previewPod.value.at(-1);

      // == do nothing if there's no last character
      if (isNullish(maybeLastCharacter)) return;

      // == last character is the same as the input
      if (maybeLastCharacter === operatorsSymbols.percent.value) return;

      // == last character is an operator, replace it
      if (isOperatorSymbol(maybeLastCharacter) || isOperatorSymbolReplacement(maybeLastCharacter)) {
        previewPod.set(previewPod.value.slice(0, -1) + percentOperator);
        printUiLog({
          logType: 'info',
          type: 'input',
          data: [{
            name: 'percent',
            value: '%'
          }],
          count: 1
        });
        // In general, any input action may transition the state machine to the composing state
        toNextState(inputStates.composing);
        return;
      }

      // == last character is a decimal separtor
      if (maybeLastCharacter === decimalSeparator) {
        // - append a zero before the operator
        previewPod.set(previewPod.value + `0${percentOperator}`);
        printUiLog({
          logType: 'info',
          type: 'input',
          data: [{
            name: 'percent',
            value: '%'
          }],
          count: 1
        });
        // - update state machine
        if ($inputMachineState !== inputStates.composing) {
          toNextState(inputStates.composing);
        }
        return;
      }

      // == last character is something else, append it
      previewPod.set(previewPod.value + percentOperator);
      printUiLog({
        logType: 'info',
        type: 'input',
        data: [{
          name: 'percent',
          value: '%'
        }],
        count: 1
      });
      toNextState(inputStates.composing);
      return;
    }

    // == Result
    if ($inputMachineState === inputStates.result) {
      printUiLog({
        logType: 'info',
        type: 'input',
        data: [{
          name: 'percent',
          value: '%'
        }],
        count: 1
      });
      // - update machine state
      toNextState(inputStates.composing);

      // - reset expression snapshot here
      expressionSnapshotPod.set(null);
      previewPod.set(previewPod.value + percentOperator);

      // - update selected history entry if needed
      if (!isNullish($selectedHistoryEntryPod.value)) {
        $selectedHistoryEntryPod.set(null);
      }
      return;
    }

    // == Exception
    // - reset expression snapshot here
    expressionSnapshotPod.set(null);
    // - set to default value and append operator
    previewPod.set(defaultPreviewValue + percentOperator);
    printUiLog({
      logType: 'info',
      type: 'input',
      data: [{
        name: 'percent',
        value: '%'
      }],
      count: 1
    });
    toNextState(inputStates.composing);

    // - update selected history entry if needed
    if (!isNullish($selectedHistoryEntryPod.value)) {
      $selectedHistoryEntryPod.set(null);
    }
  }
};