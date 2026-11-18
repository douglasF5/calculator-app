import type { EnumObjectMember } from '../../lib/enum-object';
import { enumObjectFrom } from '../../lib/enum-object-from';
import { isNullish } from '../../lib/is-nullish';

export const operatorsSymbols = {
  addition: { value: '+' },
  subtraction: { value: '-' },
  multiplication: { value: '*', replacement: String.fromCodePoint(215) },
  division: { value: '/', replacement: String.fromCodePoint(247) },
  percent: { value: '%' }
} as const;

export const operatorNames = enumObjectFrom(operatorsSymbols);
export type OperatorName = EnumObjectMember<typeof operatorNames>;

export type OperatorSymbol = (typeof operatorsSymbols)[keyof typeof operatorsSymbols]['value'];

export const operatorSymbolRegex = new RegExp(`[${operatorsSymbols.addition.value}${operatorsSymbols.subtraction.value}${operatorsSymbols.division.value}${operatorsSymbols.multiplication.value}${operatorsSymbols.multiplication.replacement}${operatorsSymbols.division.replacement}]`);

export function containsAtLeastOneOperator(expression: string) {
  const regex = new RegExp(`[\\+\\-\\/%\\*${operatorsSymbols.multiplication.replacement}${operatorsSymbols.division.replacement}]`);
  return regex.test(expression);
}

type UnaryOperatorSymbol = Extract<OperatorSymbol, '+' | '-'>;

type OperatorEntry = [OperatorName, { value: OperatorSymbol, replacement?: string; }];

export function findOperator(callback: (entry: OperatorEntry) => boolean) {
  const maybeEntry = Object.entries(operatorsSymbols).find(entry => callback(entry as OperatorEntry));

  return maybeEntry as OperatorEntry | undefined;
}

export function isOperatorName(input: unknown): input is OperatorName {
  return !isNullish(findOperator(entry => entry[0] === input));
}

export function isOperatorSymbol(input: unknown): input is OperatorSymbol {
  return !isNullish(findOperator(entry => entry[1]?.value === input));
}

export function isUnaryOperatorSymbol(input: unknown): input is UnaryOperatorSymbol {
  return !isNullish(findOperator(([_, symbol]) => {
    return symbol.value === '+' || symbol.value === '-';
  }));
}

/** Checks whether the input is a valid operator symbol replacement. The logic here could live inside `isOperatorSymbol()`, however, because that function is a type predicate, doing so would widen the type it verifies. It's better to keep them separate for now.  */
export function isOperatorSymbolReplacement(input: unknown) {
  return !isNullish(findOperator(entry => entry[1]?.replacement === input));
}

export function withCharacterReplacement(descriptor: OperatorSymbol | OperatorName) {
  const maybeOperatorEntry = findOperator(entry => {
    return entry[0] === descriptor || entry[1]?.value === descriptor;
  });

  if (!isNullish(maybeOperatorEntry)) return maybeOperatorEntry[1]?.replacement;
}