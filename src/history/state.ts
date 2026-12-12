import { isNullish } from '../lib/is-nullish';
import { createPod } from '../lib/pod/pod';
import { selectedHistoryEntryLog } from '../log';
import { printUiLog } from '../ui-logger/actions';
import { saveHistory } from './actions';
import { findEntryById, type HistoryEntry, type HistoryGroup } from './model';

export const $historyEntriesPod = createPod<HistoryGroup[] | null>(null);
$historyEntriesPod.onUpdate(() => {
  saveHistory();
});

export const $selectedHistoryEntryPod = createPod<HistoryEntry['id'] | null>(null);
$selectedHistoryEntryPod.onUpdate(id => {
  selectedHistoryEntryLog.log(id);
  if (!isNullish(id) && !isNullish($historyEntriesPod.value)) {
    const mbEntry = findEntryById(id, $historyEntriesPod.value);
    if (isNullish(mbEntry)) return;
    printUiLog({
      logType: 'info',
      type: 'selectHistoryEntry',
      expression: mbEntry.expressionSnapshot,
      result: mbEntry.resultSnapshot
    });
  }
});

export const $isHistoryPanelOpenPod = createPod(true);
$isHistoryPanelOpenPod.onUpdate(value => {
  if (!value) {
    $selectedHistoryEntryPod.set(null);
  }
});

export const localStorageKey = 'calculator:history';
