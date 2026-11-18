import { isNullish } from '../lib/is-nullish';
import { createPod } from '../lib/pod/pod';
import type { FilterableType, Log } from './models';

export const $uiLogsList = createPod<Log[] | null>(null);
export const $hiddenLogTypes = createPod<Set<FilterableType>>(new Set());

export function filterUiLogs(uiList: Log[] | null, filtersListSet: Set<FilterableType>) {
  return isNullish(uiList)
    ? null
    : uiList.filter(log => {
      if (log.logType === 'error' && filtersListSet.has(log.logType)) return false;
      if (log.logType === 'info') {
        return !filtersListSet.has(log.type as FilterableType);
      }
      return true;
    });
}
export let $filteredLogsList: Log[] | null = filterUiLogs($uiLogsList.value, $hiddenLogTypes.value);

$uiLogsList.onUpdate(list => ($filteredLogsList = filterUiLogs(list, $hiddenLogTypes.value)));
$hiddenLogTypes.onUpdate(filters => ($filteredLogsList = filterUiLogs($uiLogsList.value, filters)));