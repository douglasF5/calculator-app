import { isFiniteNumber } from '../lib/is-finite-number';
import { tokenizerLog } from '../log';
import { decimalSeparator, decimalNumberCharacterRegex } from './models/model';
import { isOperatorSymbol, isOperatorSymbolReplacement, type OperatorSymbol } from './models/operators';

export type Token = {
  type: 'number';
  value: number;
  raw: string;
} | {
  type: 'operator';
  value: OperatorSymbol | string;
};

type TokenizerExitTag = 'invalidCharacter' | 'invalidNumber' | 'tooManyLoopIterations';
function createTokenizerExit(cause: TokenizerExitTag, index: number, value?: string) {
  return {
    ok: false,
    cause,
    index,
    value: value ?? null
  } as const;
}

// Tokenizer (or lexer)
export function tokenize(expression: string) {
  const $tokens: Token[] = [];
  let $iterationCount = 0;

  // Step: iterate through each character in the expression
  while ($iterationCount < expression.length) {
    // Step: prevent infinite loops
    if ($iterationCount > 1000) return createTokenizerExit('tooManyLoopIterations', $iterationCount);

    const char = expression[$iterationCount];

    // Case: ignore whitespace
    if (/[\s\(\)]/.test(char)) {
      $iterationCount++;
      continue;
    }

    // Case: read a number
    if (decimalNumberCharacterRegex.test(char)) {
      const startOfSegment = $iterationCount;
      let $decimalSeparatorsCount = 0;
      let $digitsCount = 0;

      // Step: loop over a numeric segment (sequence of digits with or without a decimal separator character)
      while ($iterationCount < expression.length && decimalNumberCharacterRegex.test(expression[$iterationCount])) {
        if (expression[$iterationCount] === decimalSeparator) {
          $decimalSeparatorsCount++;
        } else {
          $digitsCount++;
        }

        $iterationCount++;
      }

      // Step: get the number segment
      const rawNumberSegment = expression.slice(startOfSegment, $iterationCount);

      // Case: handle too many decimal separators or too little digits
      if ($decimalSeparatorsCount > 1 || $digitsCount === 0) return createTokenizerExit('invalidNumber', $iterationCount, rawNumberSegment);

      // Step: normalize the number by replacing commas with dots as JavaScript Number constructor only works with dots regardless of the user's locale
      const maybeValidNumber = Number(rawNumberSegment.replace(decimalSeparator, '.'));

      // Case: invalid number
      if (!isFiniteNumber(maybeValidNumber)) return createTokenizerExit('invalidNumber', $iterationCount, maybeValidNumber);

      // Case: register a valid numeric token
      $tokens.push({ type: "number", value: maybeValidNumber, raw: rawNumberSegment });
      continue;
    }

    // Case: read an operator
    if (isOperatorSymbol(char) || isOperatorSymbolReplacement(char)) {
      $tokens.push({ type: "operator", value: char });
      $iterationCount++;
      continue;
    }

    // Case: reject unsupported characters
    return createTokenizerExit('invalidCharacter', $iterationCount, char);
  }

  tokenizerLog.log('tokens produced', $tokens);

  // Step: return the tokens
  return { ok: true, tokens: $tokens } as const;
}