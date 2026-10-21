import { isFiniteNumber } from '../lib/is-finite-number';
import { isTaggedObject, type TaggedObject } from '../lib/tagged-object';
import type { UnwrappedSet } from '../lib/unwrapped-set';
import { decimalSeparator, numberWithDecimalSeparatorRegex } from '../model/model';
import { isOperatorSymbol, isOperatorSymbolReplacement, type OperatorSymbol } from '../model/operators';

type Token = {
  type: 'number';
  value: number;
  raw: string;
} | {
  type: 'operator';
  value: OperatorSymbol | string;
};

export const tokenizerExitTagsSet = new Set(['exit:invalidCharacter', 'exit:invalidNumber'] as const);
type TokenizerExitTag = UnwrappedSet<typeof tokenizerExitTagsSet>;
type TokenizerExit = Readonly<TaggedObject<TokenizerExitTag, {
  index: number, value: string | null;
}>>;

function createTokenizerExit(tag: TokenizerExitTag, index: number, value?: string) {
  return Object.freeze({
    __tag: tag,
    index,
    value: value ?? null
  });
}

export function isTokenizerExit(input: unknown): input is TokenizerExit {
  return isTaggedObject(input) && tokenizerExitTagsSet.has(input.__tag as TokenizerExitTag);
}

export function tokenize(expression: string) {
  const tokens: Token[] = [];
  let $index = 0;

  // Step: iterate through each character in the expression
  while ($index < expression.length) {
    const char = expression[$index];

    // Case: ignore whitespace
    if (/\s/.test(char)) {
      $index++;
      continue;
    }

    // Case: read a number
    if (numberWithDecimalSeparatorRegex.test(char)) {
      const startOfSegment = $index;
      let $decimalSeparatorsCount = 0;
      let $digitsCount = 0;

      // Step: loop over a numeric segment (sequence of digits with or without a decimal separator character)
      while ($index < expression.length && numberWithDecimalSeparatorRegex.test(expression[$index])) {
        if (expression[$index] === decimalSeparator) {
          $decimalSeparatorsCount++;
        } else {
          $digitsCount++;
        }

        $index++;
      }

      // Step: get the number segment
      const rawNumberSegment = expression.slice(startOfSegment, $index);

      // Case: handle too many decimal separators or too little digits
      if ($decimalSeparatorsCount > 1 || $digitsCount === 0) return createTokenizerExit('exit:invalidNumber', $index, rawNumberSegment);

      const maybeValidNumber = Number(rawNumberSegment);

      // Case: invalid number
      if (!isFiniteNumber(maybeValidNumber)) return createTokenizerExit('exit:invalidNumber', $index, rawNumberSegment);

      // Case: register a valid numeric token
      tokens.push({ type: "number", value: maybeValidNumber, raw: rawNumberSegment });
      continue;
    }

    // Case: read an operator
    if (isOperatorSymbol(char) || isOperatorSymbolReplacement(char)) {
      tokens.push({ type: "operator", value: char });
      $index++;
      continue;
    }

    // Case: reject unsupported characters
    return createTokenizerExit('exit:invalidCharacter', $index, char);
  }

  // Step: return the tokens
  return tokens;
}