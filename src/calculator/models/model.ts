import { createEnumObject, type EnumObjectMember } from '../../lib/enum-object';
import { isNullish } from '../../lib/is-nullish';

// Enclosing symbols
export const parentheses = {
  left: '(',
  right: ')'
} as const;

type EnclosingSymbol = (typeof parentheses)[keyof typeof parentheses];

export function isEnclosingSymbol(input: unknown): input is EnclosingSymbol {
  return typeof input === 'string' && (input === parentheses.left || input === parentheses.right);
}

// Decimal separator
export const decimalSeparator = ',' as const;
export type DecimalSeparator = typeof decimalSeparator;

export const decimalNumberCharacterRegex = new RegExp(`[\\d${decimalSeparator}]`);
export const enclosedDecimalNumberCharacterRegex = new RegExp(`[\\d${decimalSeparator}\\(\\)-]`);

export const enclosedDecimalNumberRegex = new RegExp("^\\(-[\\d,]*\\)$");

// App actions
export const actionNames = createEnumObject(['clearAll', 'delete', 'flipSign', 'calculate', 'inputDigit', 'inputDecimalSeparator', 'inputOperator', 'inputPercentOperator']);
export type ActionName = EnumObjectMember<typeof actionNames>;

export const calculateSymbol = '=' as const;
export type CalculateSymbol = typeof calculateSymbol;

// Evaluator exits
export const uiErrorMessages = {
  undefinedResult: 'Undefined',
  invalidExpression: 'Invalid expression',
  indeterminateResult: 'Indeterminate',
  failedToCalculateResult: 'Failed to calculate'
} as const;

export type EvaluatorExitTag = (keyof typeof uiErrorMessages) | 'tooManyLoopIterations';
export function createEvaluatorExit<T>(cause: EvaluatorExitTag, value?: T) {
  return {
    ok: false,
    cause: cause,
    value: value ?? null
  } as const;
}

// Tokens
export function getLastSeenTokenRange(expression: string, regex: RegExp) {
  // Case: empty string
  if (expression.length === 0) return;

  // Step: set up pointers
  let $endIndex: number | null = null;
  let $startIndex: number | null = null;

  let $index = expression.length - 1;
  while ($index >= 0) {
    // Case: character read matches the regex
    if (regex.test(expression[$index])) {
      // Case: first time seeing a matching character
      if (isNullish($endIndex)) {
        $endIndex = $index;
      }

      // Case: first character
      if ($index === 0) {
        $startIndex = 0;
        break;
      }

      // Step: increment count
      $index--;
      continue;
    }

    // Case: character read doesn't match regex
    // Case: it has seen a matching character before
    if (!isNullish($endIndex)) {
      $startIndex = $index + 1;
      break;
    }

    // Step: increment count
    $index--;
  }

  // Case: both pointers are set
  if (!isNullish($endIndex) && !isNullish($startIndex)) {
    return [$startIndex, $endIndex] as const;
  }
}

export function getLastSeenToken(expression: string, regex: RegExp) {
  const maybeSegmentRange = getLastSeenTokenRange(expression, regex);

  // Case: both pointers are available
  if (!isNullish(maybeSegmentRange)) {
    return expression.slice(maybeSegmentRange[0], maybeSegmentRange[1] + 1);
  }
}

// Utils
export const numberFormatter = new Intl.NumberFormat("pt-BR");