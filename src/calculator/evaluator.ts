import { getSyncLoopGuard } from '../lib/get-sync-loop-guard';
import { isNullish } from '../lib/is-nullish';
import { wrapInResult } from '../lib/result';
import { evalLog } from '../log';
import { createEvaluatorExit } from './models/model';
import { isUnaryOperatorSymbol, operatorsSymbols } from './models/operators';
import { applyMathOperation, getOperationFromSymbol, mathOperations } from './math';
import type { Token } from './tokenizer';

export function evaluateExpression(tokens: Token[]) {
  // Case: there are no tokens
  if (tokens.length === 0) return createEvaluatorExit('invalidExpression', 'No tokens');

  // Step: first pass, resolve unary operator, percentage, multiplication, and division
  let $tokensDraft: Token[] = [...tokens];
  let $iterationCount = 0;
  const loopGuard = getSyncLoopGuard(1000);

  evalLog.log('Initial tokens', [...$tokensDraft], tokens);

  while ($iterationCount < $tokensDraft.length) {
    // Step: prevent infinite loops
    if (loopGuard.shouldStop()) return createEvaluatorExit('tooManyLoopIterations', $iterationCount);

    const token = $tokensDraft[$iterationCount];

    // Case: token is a number, so move on to the next token
    if (token.type === 'number') {
      $iterationCount++;
      continue;
    }

    // Case: handle percent operator
    if (token.value === operatorsSymbols.percent.value) {
      // Step: get operand
      const left = $tokensDraft[$iterationCount - 1];

      // Case: left operand is not a number
      if (left?.type !== 'number') return createEvaluatorExit('invalidExpression', 'Invalid left operand');

      // Step: calculate the result
      const result = applyMathOperation(mathOperations.division, left.value, 100);

      // Case: failed to evaluate the math expression
      if (!result.ok) return result;

      // Case: result was successfully calculated
      // Step: replace values in place
      $tokensDraft.splice($iterationCount - 1, 2, {
        type: 'number',
        value: result.content,
        raw: String(result.content)
      });

      // Continue without changing the iteration count variable due to mutation in the array length
      continue;
    }

    // Case: handle unary operators
    if (token.type === 'operator'
      && isUnaryOperatorSymbol(token.value)
      && ($tokensDraft[$iterationCount - 1]?.type === 'operator' || isNullish($tokensDraft[$iterationCount - 1])
      )
      && $tokensDraft[$iterationCount + 1]?.type === 'number'
    ) {
      // Step: get the operand
      const right = $tokensDraft[$iterationCount + 1];
      if (right?.type !== 'number') return createEvaluatorExit('invalidExpression', 'Invalid right operand');

      // Step: calculate the result
      const result = applyMathOperation(
        mathOperations.multiplication,
        right.value,
        token.value === operatorsSymbols.subtraction.value ? -1 : 1
      );

      // Case: failed to evaluate the math expression
      if (!result.ok) return result;

      // Case: result was successfully calculated
      // Step: replace values in place
      $tokensDraft.splice($iterationCount, 2, {
        type: 'number',
        value: result.content,
        raw: String(result.content)
      });

      $iterationCount++;
      continue;
    }

    // Case: ignore plus and minus in the first pass
    if (token.type === 'operator' && (token.value === operatorsSymbols.addition.value || token.value === operatorsSymbols.subtraction.value)
    ) {
      $iterationCount++;
      continue;
    }

    // Case: handle remaining operators (multiplication and division)
    // Step: get operands
    const left = $tokensDraft[$iterationCount - 1];
    let $right = $tokensDraft[$iterationCount + 1];

    // Case: left operand is not a number
    if (left?.type !== 'number') return createEvaluatorExit('invalidExpression', 'Invalid left operand');

    // Step: determine the operation
    const operationFunctionResult = getOperationFromSymbol(token.value);

    // Case: no operation found for the current operator symbol
    if (!operationFunctionResult.ok) return createEvaluatorExit('invalidExpression', 'Could not define operation');

    // Case: right operand is a number
    if ($right?.type === 'number') {
      // Step: calculate the result
      const result = applyMathOperation(
        operationFunctionResult.content,
        left.value,
        $right.value,
      );

      // Case: failed to evaluate the math expression
      if (!result.ok) return result;

      // Case: result was successfully calculated
      // Step: update result in place
      $tokensDraft.splice($iterationCount - 1, 3, {
        type: 'number',
        value: result.content,
        raw: String(result.content)
      });

      // Continue without changing the iteration count variable due to mutation in the array length
      continue;
    }

    // Case: right is a unary operator
    if ($right?.type === 'operator'
      && isUnaryOperatorSymbol($right.value)
      && $tokensDraft[$iterationCount + 2]?.type === 'number'
    ) {
      // Step: resolve right-hand side operator
      const unaryOperator = $right;
      let $rightToken = $tokensDraft[$iterationCount + 2];

      // Case: token after unary operator is not a number; check this again here to narrow the type
      if ($rightToken?.type !== 'number') return createEvaluatorExit('invalidExpression', 'Invalid right operand');

      // Step: resolve value sign
      $rightToken.value *= unaryOperator.value === operatorsSymbols.addition.value ? -1 : 1;

      // Step: calculate value
      const result = applyMathOperation(
        operationFunctionResult.content,
        left.value,
        $rightToken.value,
      );

      // Case: failed to evaluate the math expression
      if (!result.ok) return result;

      // Step: update result in place
      $tokensDraft.splice($iterationCount - 1, 4, {
        type: 'number',
        value: result.content,
        raw: String(result.content)
      });

      // Continue without changing the iteration count variable due to mutation in the array length
      continue;
    }

    return createEvaluatorExit('invalidExpression', 'Failed to resolve unary operator');
  }

  evalLog.log('After first pass', [...$tokensDraft], tokens);

  // Step: second pass, resolve addition and subtraction
  // Step: reset iteration count variable for reuse
  $iterationCount = 0;
  loopGuard.reset();

  while ($iterationCount < $tokensDraft.length) {
    // // Step: prevent infinite loops
    if (loopGuard.shouldStop()) return createEvaluatorExit('tooManyLoopIterations', $iterationCount);

    const token = $tokensDraft[$iterationCount];
    evalLog.log('Tokens', $tokensDraft);
    evalLog.log('Read token', token);

    // Case: number token
    if (token?.type === 'number') {
      evalLog.log('It is a number', token);
      $iterationCount++;
      continue;
    };

    // Case: operator token
    // Step: resolve operation
    const operationFunctionResult = getOperationFromSymbol(token.value);

    // Case: no operation found for the current operator symbol
    if (!operationFunctionResult.ok) return createEvaluatorExit('invalidExpression', 'Could not define operation');

    evalLog.log('Operation', operationFunctionResult.ok);

    // Step: perform operation
    const left = $tokensDraft[$iterationCount - 1];
    const right = $tokensDraft[$iterationCount + 1];

    // Case: both operands are valid
    if (left?.type === 'number' && right?.type === 'number') {
      evalLog.log('Time to apply math', token, left, right);
      // Step: calculate result
      const result = applyMathOperation(
        operationFunctionResult.content,
        left.value,
        right.value,
      );

      // Case: failed to evaluate the math expression
      evalLog.log('Result', token, left, right, result);
      if (!result.ok) return result;

      // Step: update result in place
      $tokensDraft.splice($iterationCount - 1, 3, {
        type: 'number',
        value: result.content,
        raw: String(result.content)
      });

      continue;
    }

    return createEvaluatorExit('invalidExpression', 'Failed to resolve addition and subtraction operations');
  }

  // Case: for some reason, the tokens array is empty
  const resultToken = $tokensDraft.at(-1);
  if ($tokensDraft.length === 0
    || resultToken?.type === 'operator'
    || isNullish(resultToken?.value)
  ) {
    return createEvaluatorExit('failedToCalculateResult', 'Failed to evaluate expression');
  };

  // Step: return result
  return wrapInResult(true, resultToken.value);
}