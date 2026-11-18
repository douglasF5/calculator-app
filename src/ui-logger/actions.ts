import { isNullish } from '../lib/is-nullish';
import { isAccumulatableLog, type Log } from './models';
import { $uiLogsList } from './state';

export function printUiLog(logData: Log) {
  // == logs list is empty
  if (isNullish($uiLogsList.value)) {
    $uiLogsList.set([logData]);
    return;
  }

  // == list isn't empty
  const mbLastLog = $uiLogsList.value.at(-1);

  // == accumulate log
  if (logData.logType !== 'error'
    && !isNullish(mbLastLog)
    && mbLastLog.logType !== 'error'
    && isAccumulatableLog(logData)
    && isAccumulatableLog(mbLastLog)
    && logData.type === mbLastLog.type
  ) {
    // == type is input, append log
    if (logData.type === 'input' && mbLastLog.type === 'input') {
      mbLastLog.data.push(logData.data.at(0)!);
    }
    // - mutate state and notify
    mbLastLog.count++;
    $uiLogsList.notify();
    return;
  }

  // == add log
  $uiLogsList.value.push(logData);
  $uiLogsList.notify();
}

export function clearLogs() {
  $uiLogsList.set(null);
}