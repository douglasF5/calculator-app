import { isNullish } from '../../lib/is-nullish';
import { digits, digitsNames, toValidDigit } from './digits';
import { actionNames, calculateSymbol, decimalSeparator } from './model';
import { findOperator, operatorNames, operatorsSymbols } from './operators';

// Key descriptors
export const keysDescriptors = [
  {
    action: actionNames.delete,
    name: actionNames.delete,
    value: actionNames.delete,
  },
  {
    action: actionNames.clearAll,
    name: actionNames.clearAll,
    value: 'ac',
  },
  {
    action: actionNames.inputPercentOperator,
    name: operatorNames.percent,
    value: operatorsSymbols.percent.value,
  },
  {
    action: actionNames.inputOperator,
    name: operatorNames.division,
    value: operatorsSymbols.division.value,
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[7],
    value: digits[7],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[8],
    value: digits[8],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[9],
    value: digits[9],
  },
  {
    action: actionNames.inputOperator,
    name: operatorNames.multiplication,
    value: operatorsSymbols.multiplication.value,
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[4],
    value: digits[4],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[5],
    value: digits[5],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[6],
    value: digits[6],
  },
  {
    action: actionNames.inputOperator,
    name: operatorNames.subtraction,
    value: operatorsSymbols.subtraction.value,
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[1],
    value: digits[1],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[2],
    value: digits[2],
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[3],
    value: digits[3],
  },
  {
    action: actionNames.inputOperator,
    name: operatorNames.addition,
    value: operatorsSymbols.addition.value,
  },
  {
    action: actionNames.flipSign,
    name: actionNames.flipSign,
    value: actionNames.flipSign,
  },
  {
    action: actionNames.inputDigit,
    name: digitsNames[0],
    value: digits[0],
  },
  {
    action: actionNames.inputDecimalSeparator,
    name: 'decimalSeparator',
    value: decimalSeparator,
  },
  {
    action: actionNames.calculate,
    name: actionNames.calculate,
    value: calculateSymbol,
  },
] as const;
export type KeyDescriptor = (typeof keysDescriptors)[number];

// Utilities
const emphasizedKeys: Set<KeyDescriptor['name']> = new Set([actionNames.delete, actionNames.clearAll, operatorNames.percent]);
export function getKeyButtonVariant(keyDescriptor: KeyDescriptor) {
  if (keyDescriptor.action === actionNames.inputOperator || keyDescriptor.action === actionNames.calculate) return 'prominent';
  if (emphasizedKeys.has(keyDescriptor.name)) return 'emphasized';

  return 'neutral';
}

type ClassSchema = {
  keyDescriptor: KeyDescriptor;
  isPressed: boolean;
};
export function getKeyButtonClass({ keyDescriptor, isPressed }: ClassSchema) {
  let $classes: string[] = [
    'key',
    getKeyButtonVariant(keyDescriptor),
    isPressed ? 'key-pressed' : ''
  ];
  return $classes.join(' ');
}

export function toKeyDescriptor(keyString: string) {
  // Step: try to parse as digit
  const maybeDigit = toValidDigit(keyString);
  if (!isNullish(maybeDigit)) return keysDescriptors.find(d => d.value === maybeDigit);

  // Step: try to parse as operator
  const maybeOperatorEntry = findOperator(([_, symbol]) => symbol.value === keyString);
  if (!isNullish(maybeOperatorEntry)) return keysDescriptors.find(d => d.value === maybeOperatorEntry[1]?.value);

  // Step: other keys
  if (keyString === decimalSeparator) return keysDescriptors.find(d => d.value === decimalSeparator);

  if (keyString === calculateSymbol) return keysDescriptors.find(d => d.value === calculateSymbol);

  if (keyString === 'Backspace' || keyString === 'Delete') return keysDescriptors.find(d => d.action === actionNames.delete);
}