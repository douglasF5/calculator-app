import type { Digit } from '../calculator/models/digits';
import type { DecimalSeparator } from '../calculator/models/model';
import type { OperatorName, operatorsSymbols } from '../calculator/models/operators';
import { createEnumObject, isEnumObjectMember, type EnumObjectMember } from '../lib/enum-object';
import { isFiniteNumber } from '../lib/is-finite-number';
import { matchesObjectShape } from '../lib/matches-object-shape';

type InputEvent = {
  name: 'digit';
  value: Digit;
} | {
  name: 'operator';
  value: OperatorName;
} | {
  name: 'percent';
  value: typeof operatorsSymbols.percent.value;
} | {
  name: 'decimalSeparator';
  value: DecimalSeparator;
};

const logTypes = createEnumObject(['info', 'error', 'custom']);
type LogType = EnumObjectMember<typeof logTypes>;

export type ErrorLog = {
  logType: 'error';
  cause: string;
  message?: string | null;
};

export const accumulableLogTypes = createEnumObject(['input', 'delete', 'clear', 'flipSign', 'loadedHistory']);

export const logFilterOptions = [
  {
    label: 'Errors',
    filters: ['error']
  },
  {
    label: 'Actions',
    filters: ['input', 'delete', 'clear', 'flipSign']
  },
  {
    label: 'History',
    filters: ['loadedHistory', 'selectHistoryEntry']
  }
] as const;
export type FilterableType = (typeof logFilterOptions)[number]['filters'][number];

type AccumulatableLog =
  | { type: 'input', count: number; data: InputEvent[]; logType: LogType; }
  | { type: 'delete'; count: number; logType: LogType; }
  | { type: 'clear'; count: number; logType: LogType; }
  | { type: 'flipSign'; count: number; logType: LogType; }
  | { type: 'loadedHistory'; count: number; logType: LogType; };

export type InfoLog =
  | AccumulatableLog
  | {
    type: 'evaluation', steps: {
      tokenization: boolean | null;
      syntaxCheck: boolean | null;
      evaluation: boolean | null;
    };
    logType: LogType;
  } | {
    logType: LogType;
    type: 'selectHistoryEntry';
    expression: string;
    result: string;
  };

export function isAccumulatableLog(input: unknown): input is AccumulatableLog {
  return matchesObjectShape(input, {
    type: _ => isEnumObjectMember(_, accumulableLogTypes),
    count: isFiniteNumber,
    logType: _ => isEnumObjectMember(_, logTypes)
  });
}

export type Log = InfoLog | ErrorLog;