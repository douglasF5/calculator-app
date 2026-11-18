import { wrapInResult } from './result';

export function throwToResult<ReturnType>(callbackMayThrow: () => ReturnType) {
  try {
    return wrapInResult(true, callbackMayThrow());
  } catch (thrownData) {
    return wrapInResult(false, thrownData);
  }
}