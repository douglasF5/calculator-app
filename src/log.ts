import { createLogger as l, type LoggerContext } from './lib/create-logger';

const allowedLoggerLabels = new Set(['#historyLocalStorageLog']);
const guards = { silenceByTag: (context: LoggerContext) => allowedLoggerLabels.has(context.label) };

export const inputLog = l('#input', { shouldLogLabel: false, guards });
export const evalLog = l('#evaluator', { guards });
export const tokenizerLog = l('#tokenizer', { guards });
export const actionsLog = l('#actions', { guards });
export const stateMachineLog = l('#stateMachine', { guards });
export const selectedHistoryEntryLog = l('#selectedHistoryEntry', { guards });
export const historyLocalStorageLog = l('#historyLocalStorageLog', { guards });