import { createEnumObject, type EnumObjectMember } from '../lib/enum-object';
import { getStateMachineUpdater } from '../lib/get-state-machine-updater';
import { createResult } from '../lib/result';
import { operatorsSymbols } from './models/operators';
import { type Token } from './tokenizer';

type SyntaxValidatorExitTag = 'unexpectedToken' | 'unexpectedEnd' | 'emptyExpression' | 'invalidExpression';
function createSyntaxValidatorExit(cause: SyntaxValidatorExitTag, index: number, value?: string) {
  return {
    ok: false,
    cause,
    index,
    value: value ?? null
  } as const;
}

// State machine
const tokenInputs = createEnumObject(['operator', 'number', 'unaryOperator', 'percentOperator']);
type TokenInput = EnumObjectMember<typeof tokenInputs>;

const machineTransitions = {
  initial: { number: 'numberAdded', unaryOperator: 'unaryAdded' },
  numberAdded: { operator: 'operatorAdded', percentOperator: 'percentAdded' },
  operatorAdded: { number: 'numberAdded', unaryOperator: 'unaryAdded' },
  percentAdded: { operator: 'operatorAdded' },
  unaryAdded: { number: 'numberAdded' },
} as const;
type States = keyof typeof machineTransitions;

// Syntax validator
export function validateSyntax(tokens: Token[]) {
  // Case: empty token
  if (tokens.length === 0) return createSyntaxValidatorExit('emptyExpression', 0);

  // Case: there are tokens
  // Step: prepare state
  let $currentState = 'initial' as States;

  const toNextState = getStateMachineUpdater<States, TokenInput>(
    machineTransitions,
    nextState => ($currentState = nextState),
    () => $currentState as keyof typeof machineTransitions
  );

  // Step: read tokens
  for (let $iterationCount = 0; $iterationCount < tokens.length; $iterationCount++) {
    const token = tokens[$iterationCount];

    // Case: token is number
    if (token.type === 'number') {
      // Case: number wasn't expected here
      if (!toNextState(tokenInputs.number)) return createSyntaxValidatorExit('unexpectedToken', $iterationCount, token.raw);

      // Case: number was expected
      continue;
    }

    // Case: token is a percentage operator
    if (token.type === 'operator' && token.value === operatorsSymbols.percent.value) {
      // Case: percentage operator wasn't expected here
      if (!toNextState(tokenInputs.percentOperator)) return createSyntaxValidatorExit('unexpectedToken', $iterationCount, token.value);

      // Case: percentage operator was expected
      continue;
    }

    // Case: operators are unexpected here
    if (!toNextState(tokenInputs.unaryOperator) && !toNextState(tokenInputs.operator)) return createSyntaxValidatorExit('unexpectedToken', $iterationCount, token.value);

    // Case: an operator is expected
  }

  // Case: it finished processing the list of tokens but still expects to read an operand, which means that the last token was probably an operator in an invalid position in the expression; exception is ending with the percentage operator
  if ($currentState !== 'numberAdded' && $currentState !== 'percentAdded') {
    return createSyntaxValidatorExit('unexpectedEnd', tokens.length, 'Expression cannot end with a binary operator.');
  }

  // Case: return ok if the syntax is correct for the evaluated expression
  return createResult(true);
}