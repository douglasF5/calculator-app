import type { EnumObjectMember } from '../lib/enum-object';
import { enumObjectFrom } from '../lib/enum-object-from';
import { isNullish } from '../lib/is-nullish';

export const operatorsSymbols = {
  addition: '+',
  subtraction: '-',
  multiplication: '*',
  division: '/',
  percent: '%'
} as const;
export const operatorsSymbolsSet = new Set(Object.values(operatorsSymbols));
export type OperatorSymbol = (typeof operatorsSymbols)[keyof typeof operatorsSymbols];

export const operatorNames = enumObjectFrom(operatorsSymbols);
export type OperatorName = EnumObjectMember<typeof operatorNames>;

export function toOperatorSymbol(input: unknown) {
  return typeof input === 'string' && operatorsSymbolsSet.has(input as OperatorSymbol) ? input as OperatorSymbol : null;
}

export function toOperatorName(input: unknown) {
  return typeof input === 'string' && Object.hasOwn(operatorNames, input) ? input as OperatorName : null;
}

function isOperatorName(input: unknown): input is OperatorName {
  return typeof input === 'string' && Object.hasOwn(operatorNames, input);
}

export function isOperatorSymbol(input: unknown): input is OperatorSymbol {
  return typeof input === 'string' && operatorsSymbolsSet.has(input as OperatorSymbol);
}

export const operatorsSymbolReplacements: Pick<Record<OperatorName, string>, 'multiplication' | 'division'> = {
  multiplication: String.fromCodePoint(215),
  division: String.fromCodePoint(247)
};
const operatorsSymbolReplacementsSet = new Set(Object.values(operatorsSymbolReplacements));
type OperatorsSymbolReplacements = typeof operatorsSymbolReplacements;

/** Checks whether the input is a valid operator symbol replacement. The logic here could live inside `isOperatorSymbol()`, however, because that function is a type predicate, doing so would widen the type it verifies. It's better to keep them separate for now.  */
export function isOperatorSymbolReplacement(input: unknown) {
  return typeof input === 'string' && operatorsSymbolReplacementsSet.has(input);
}

export function withCharacterReplacement(descriptor: OperatorSymbol | OperatorName) {
  const maybeOperatorName = isOperatorSymbol(descriptor)
    ? toOperatorName(descriptor)
    : isOperatorName(descriptor)
      ? descriptor
      : null;

  if (!isNullish(maybeOperatorName) && Object.hasOwn(operatorsSymbolReplacements, maybeOperatorName)) {
    return operatorsSymbolReplacements[maybeOperatorName as keyof OperatorsSymbolReplacements];
  }
}