import { createEnumObject, type EnumObjectMember } from '../lib/enum-object';
import { isObject } from '../lib/is-object';

// Decimal separator
export const decimalSeparator = ',' as const;
export type DecimalSeparator = typeof decimalSeparator;
export const numberWithDecimalSeparatorRegex = new RegExp(`[\\d${decimalSeparator}]`);

// App actions
export const actionNames = createEnumObject(['clearAll', 'delete', 'flipSign', 'calculate', 'inputDigit', 'inputDecimalSeparator', 'inputOperator']);
export type ActionNames = EnumObjectMember<typeof actionNames>;

export const calculateSymbol = '=' as const;
export type CalculateSymbol = typeof calculateSymbol;

// Exits
const exits = createEnumObject(['exit:indeterminateResult', 'exit:undefinedResult', 'exit:invalidExpression']);

export const indeterminateResult = Object.freeze({ __tag: exits['exit:indeterminateResult'] });
export const undefinedResult = Object.freeze({ __tag: exits['exit:undefinedResult'] });
export const invalidExpression = Object.freeze({ __tag: exits['exit:invalidExpression'] });

export type Exit = typeof indeterminateResult | typeof undefinedResult | typeof invalidExpression;

export function isExit(input: unknown): input is Exit {
  return isObject(input) && Object.hasOwn(input, '__tag') && Object.hasOwn(exits, (input as Exit).__tag);
}

// Utils
export const inputMethods = createEnumObject(['click', 'keyDown', 'keyUp']);
export type InputMethod = EnumObjectMember<typeof inputMethods>;