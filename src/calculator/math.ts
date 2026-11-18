import { throwToResult } from '../lib/throw-to-result';
import { isNullish } from '../lib/is-nullish';
import { percentOf } from '../lib/percentage-of';
import { wrapInResult } from '../lib/result';
import { createEvaluatorExit } from './models/model';
import { findOperator } from './models/operators';

// Math operations
export const mathOperations = {
  addition: (a: number, b: number) => a + b,
  subtraction: (a: number, b: number) => a - b,
  multiplication: (a: number, b: number) => a * b,
  division: (a: number, b: number) => a / b,
  percent: (a: number, b?: number) => percentOf(a, b),
} as const;

type MathOperationFunction = (typeof mathOperations)[keyof typeof mathOperations];

export function applyMathOperation(operationCallback: MathOperationFunction, a: number, b: number) {
  // Step: try to calculate the result
  const operationResult = throwToResult(() => operationCallback(a, b));

  // Case: an error was thown during a math operation
  if (!operationResult.ok) return createEvaluatorExit('failedToCalculateResult', operationResult.content);

  // Case: operation result is unacceptable (NaN or Infinity)
  if (Number.isNaN(operationResult.content)) return createEvaluatorExit('undefinedResult');
  if (!Number.isFinite(operationResult.content)) return createEvaluatorExit('indeterminateResult');

  // Case: result is valid and acceptable
  return wrapInResult(true, operationResult.content);
}

export function getOperationFromSymbol(operatorString: string) {
  const maybeOperatorEntry = findOperator(([, symbol]) => operatorString === symbol.value || operatorString === symbol?.replacement);

  // Case: cannot determine operation name
  if (isNullish(maybeOperatorEntry)) return createEvaluatorExit('invalidExpression', 'Missing operation');

  // Case: it has operation name
  const maybeOperationFunction = mathOperations?.[maybeOperatorEntry[0]];

  // Case: cannot find operation function
  if (isNullish(maybeOperationFunction)) return createEvaluatorExit('invalidExpression', 'Missing operation');

  // Case: found operation function
  return wrapInResult(true, maybeOperationFunction);
}