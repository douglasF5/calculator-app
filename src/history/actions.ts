import { expressionSnapshotPod, previewPod } from '../calculator/state';
import { inputStates, toNextState } from '../calculator/input-state-machine';
import { isNullish } from '../lib/is-nullish';
import { findEntryById, findIndicesById, getEntryAt, getEntryGroupName, isHistoryEntriesList, type HistoryEntry } from './model';
import { $historyEntriesPod, localStorageKey, $selectedHistoryEntryPod } from './state';
import { throwToResult } from '../lib/throw-to-result';
import { historyLocalStorageLog } from '../log';
import { printUiLog } from '../ui-logger/actions';
import { groupIntoTuples, flatGroupTuples } from '../lib/group-into-typle';

export function addEntry(
  resultSnapshot: HistoryEntry['resultSnapshot'],
  expressionSnapshot: HistoryEntry['expressionSnapshot']
) {
  // == last added entry (first item) has the same expression, no op
  if (!isNullish($historyEntriesPod.value) && getEntryAt(0, 0, $historyEntriesPod.value)?.expressionSnapshot === expressionSnapshot) return;

  // - prepare new entry
  const nowDateString = String(Date.now());
  const newEntry: HistoryEntry = {
    id: `${nowDateString}${expressionSnapshot}`,
    createdAt: nowDateString,
    resultSnapshot,
    expressionSnapshot
  };
  // - get group name
  const groupName = getEntryGroupName(newEntry);

  // == state is null – assign an array with the new entry and group inside it
  if (isNullish($historyEntriesPod.value)) {
    $historyEntriesPod.set([
      [groupName, [newEntry]]
    ]);
    return;
  }

  // == state is array
  const mbGroupIndex = $historyEntriesPod.value.findIndex(tuple => tuple[0] === groupName);
  // == group doesn't exist
  if (mbGroupIndex < 0) {
    $historyEntriesPod.value.unshift([groupName, [newEntry]]);
  } else {
    // == group already exists
    $historyEntriesPod.value[mbGroupIndex][1].unshift(newEntry);
  }

  $historyEntriesPod.notify();
}
export function deleteSelectedEntry() {
  // == no selected entry or no history entries
  if (isNullish($selectedHistoryEntryPod.value) || isNullish($historyEntriesPod.value)) return;

  // == there are entries
  // - try to find entry index
  const [mbGroupIndex, mbEntryIndex] = findIndicesById($selectedHistoryEntryPod.value, $historyEntriesPod.value);

  // == entry not found
  // not checking if the group wasn't found because the findIndicesById function is suppose to return the group index as -1 only when the entry index is also -1
  if (mbEntryIndex < 0) return;

  // == entry is the last one – remove group entirely
  if ($historyEntriesPod.value[mbGroupIndex][1].length === 1) {
    // == group is the last one – set state to null
    if ($historyEntriesPod.value.length === 1) {
      $historyEntriesPod.set(null);
      return;
    }
    // == there are more groups
    $historyEntriesPod.value.splice(mbGroupIndex, 1);
    $historyEntriesPod.notify();
    return;
  }

  // - delete entry
  $historyEntriesPod.value[mbGroupIndex][1].splice(mbEntryIndex, 1);
  $historyEntriesPod.notify();

  // - also reset history entry selection
  $selectedHistoryEntryPod.set(null);
}
export function selectEntry(id: HistoryEntry['id']) {
  // == no history entries
  if (isNullish($historyEntriesPod.value)) return;

  // == there are entries
  // - try to find entry
  const mbEntry = findEntryById(id, $historyEntriesPod.value);

  // == entry not found
  if (isNullish(mbEntry)) return;

  // - entry found, set state
  $selectedHistoryEntryPod.set(id);

  // - update calculator state, too
  previewPod.set(String(mbEntry.resultSnapshot));
  expressionSnapshotPod.set(mbEntry.expressionSnapshot);
  toNextState(inputStates.result);
}
export function resetEntrySelection() {
  $selectedHistoryEntryPod.set(null);
}
export function loadHistory() {
  // - try to retrieve the data from local storage as string
  const mbHistoryString = localStorage.getItem(localStorageKey);
  // == no data
  if (isNullish(mbHistoryString)) return;
  // - try to parse the data into a javascript object
  const parseResult = throwToResult(() => JSON.parse(mbHistoryString));
  // == an error happened
  if (!parseResult.ok) {
    printUiLog({
      logType: 'error',
      cause: 'Failed to load history'
    });
    historyLocalStorageLog.warn('Fail to load history', parseResult.content);
    return;
  }
  // - try to validate the data
  // == data is valid, set state
  if (isHistoryEntriesList(parseResult.content)) {
    printUiLog({
      logType: 'info',
      type: 'loadedHistory',
      count: 1
    });
    const groupedData = groupIntoTuples(parseResult.content, getEntryGroupName);
    $historyEntriesPod.set(groupedData);
    return;
  }
  // == data is invalid
  historyLocalStorageLog.warn('History data loaded from local storage is invalid', parseResult.content);
}
export function saveHistory() {
  // == there is data to be saved
  if (!isNullish($historyEntriesPod.value)) {
    const ungroupedData = flatGroupTuples($historyEntriesPod.value);
    // - ungroup and try to stringfy the data
    const parseResult = throwToResult(() => {
      return JSON.stringify(ungroupedData);
    });
    // == could stringfy it
    if (parseResult.ok) {
      // - save the data
      localStorage.setItem(localStorageKey, parseResult.content);
      return;
    }
    // == failed to stringfy
    historyLocalStorageLog.warn('Fail to parse history before saving it', parseResult.content);
    return;
  }

  // == otherwise, override local storage
  localStorage.removeItem(localStorageKey);
};
export async function copyToClipBoard(input: string) {
  try {
    await navigator.clipboard.writeText(input);
    return true;
  } catch {
    return false;
  }
}
export async function copyHistoryData(property: 'expression' | 'result' = 'result') {
  // == no entry selected – no op
  // == list is empty – no op
  if (isNullish($selectedHistoryEntryPod.value) || isNullish($historyEntriesPod.value)) return false;
  // == there is an entry selected
  // - find the entry in the history list
  const mbEntry = findEntryById($selectedHistoryEntryPod.value, $historyEntriesPod.value);
  // == didn't find entry – no op
  if (isNullish(mbEntry)) return false;
  // == found entry
  // - copy the property `expression` or `result`
  return copyToClipBoard(property === 'result'
    ? mbEntry.resultSnapshot
    : mbEntry.expressionSnapshot
  );
}
export function clearHistory() {
  if (isNullish($historyEntriesPod.value)) return;
  $historyEntriesPod.set(null);
}
