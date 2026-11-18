import { isNullish } from './is-nullish';

type ConsoleMethods = Extract<keyof Console, 'log' | 'warn' | 'table' | 'error' | 'info'>;
export type LoggerContext = {
  logMethod: ConsoleMethods;
  label: string;
  isSequential: boolean;
  shouldLogLabel: boolean;
};
type LoggerGuards<K extends string> = Record<K, ((context: LoggerContext) => boolean)>;
type LoggerOptions<K extends string> = {
  guards: LoggerGuards<K>,
  shouldLogLabel: boolean;
};

/** Logs values to the console based on context data and guards. */
function log<GuardName extends string>(input: unknown[], context: LoggerContext, guards?: LoggerGuards<GuardName>) {
  let $canLog = true;

  // Case: has guards
  if (!isNullish(guards)) {
    // Step: resolve guards
    for (const guardName in guards) {
      // Case: if the guard returns true, continue
      if (guards[guardName]?.(context)) continue;
      // Case: otherwise, set flag to false and short circuit
      $canLog = false;
      break;
    }
  }

  // Case: cannot log after resolving the guards
  if (!$canLog) return;

  // Step: log
  // Case: multiple sequential logs
  if (context.isSequential) {
    // Step: log label first
    if (context.shouldLogLabel) {
      console.log(context.label);
    }

    // Step: log remaining content
    input.forEach(value => {
      console[context.logMethod](value);
    });
    return;
  }

  // Case: multiple inline logs
  if (context.shouldLogLabel) {
    console[context.logMethod](context.label, ...input);
  } else {
    console[context.logMethod](...input);
  }
}

/** Creates and sets up a logger object. */
export function createLogger<GuardName extends string>(label = 'logger', options?: Partial<LoggerOptions<GuardName>>) {
  const shouldLogLabel = options?.shouldLogLabel ?? true;
  return {
    log: (...input: unknown[]) => {
      log(input, { label, logMethod: 'log', isSequential: false, shouldLogLabel }, options?.guards);
    },
    warn: (...input: unknown[]) => {
      log(input, { label, logMethod: 'warn', isSequential: false, shouldLogLabel }, options?.guards);
    },
    error: (...input: unknown[]) => {
      log(input, { label, logMethod: 'error', isSequential: false, shouldLogLabel }, options?.guards);
    },
    info: (...input: unknown[]) => {
      log(input, { label, logMethod: 'info', isSequential: false, shouldLogLabel }, options?.guards);
    },
    table: (...input: unknown[]) => {
      log(input, { label, logMethod: 'table', isSequential: false, shouldLogLabel }, options?.guards);
    },
    list: (...input: unknown[]) => {
      log(input, { label, logMethod: 'log', isSequential: true, shouldLogLabel }, options?.guards);
    },
  } as const;
}