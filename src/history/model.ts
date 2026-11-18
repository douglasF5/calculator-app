import { isArrayOf } from '../lib/is-array-of';
import { isNullish, type Nullish } from '../lib/is-nullish';
import { isString } from '../lib/is-string';
import { matchesObjectShape } from '../lib/matches-object-shape';
import type { TypePredicateTarget } from '../lib/type-predicate';

export const isHistoryEntriesList = (_: unknown) => isArrayOf(_,
  _ => matchesObjectShape(_, {
    id: isString,
    createdAt: isString,
    resultSnapshot: isString,
    expressionSnapshot: isString,
  })
);

export type HistoryEntry = TypePredicateTarget<typeof isHistoryEntriesList>[number];
export type HistoryGroup = [string, HistoryEntry[]];

export function getEntryGroupName(entry: HistoryEntry) {
  const formatter = new Intl.DateTimeFormat(undefined, { month: 'long' });
  const date = new Date(Number(entry.createdAt));
  const defaultGroupName = date.toLocaleDateString();
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // == date is today
  if (defaultGroupName === today.toLocaleDateString()) return 'Today';
  // == date is yesterday
  if (defaultGroupName === yesterday.toLocaleDateString()) return 'Yesterday';

  // == date is this year – grouped by month
  const month = formatter.format(date);
  const thisYear = String(date.getFullYear());
  if (date.getFullYear() === today.getFullYear()) return month;
  // == date is not this year – grouped by month
  return `${month} ${thisYear}`;
}

export function findEntryById(id: HistoryEntry['id'], historyGroupedEntries: HistoryGroup[]) {
  let $entry: HistoryEntry | Nullish = null;

  for (const tuple of historyGroupedEntries) {
    $entry = tuple[1].find(entry => entry.id === id);
    if (isNullish($entry)) continue;
    return $entry;
  }
}

export function findIndicesById(id: HistoryEntry['id'], historyGroupedEntries: HistoryGroup[]): [groupIndex: number, entryIndex: number] {
  let $entryId: number | Nullish = null;

  // - iterate over tuples
  for (let $groupIndex = 0; $groupIndex < historyGroupedEntries.length; $groupIndex++) {
    // - iterate over entries for each group
    $entryId = historyGroupedEntries[$groupIndex]?.[1]?.findIndex(entry => entry.id === id);
    // == no index for entry found – continue iterating
    if (isNullish($entryId) || $entryId === -1) continue;
    // == index for entry found – return index for both group and entry
    return [$groupIndex, $entryId];
  }

  // == index for entry not found – return -1 to mimic the .find method
  return [-1, -1];
}

export function getEntryAt(groupIndex: number, entryIndex: number, historyGroupedEntries: HistoryGroup[]) {
  return historyGroupedEntries.at(groupIndex)?.[1].at(entryIndex);
}

export const stbHistoryEntries: HistoryEntry[] = [
  {
    id: 'history-001',
    createdAt: '1794832200000',
    expressionSnapshot: '125 + 375',
    resultSnapshot: '500',
  },
  {
    id: 'history-002',
    createdAt: '1794824400000',
    expressionSnapshot: '15% * 240',
    resultSnapshot: '36',
  },
  {
    id: 'history-003',
    createdAt: '1794768120000',
    expressionSnapshot: '1250 / 5',
    resultSnapshot: '250',
  },
  {
    id: 'history-004',
    createdAt: '1794752040000',
    expressionSnapshot: '89.90 + 45.50',
    resultSnapshot: '135.4',
  },
  {
    id: 'history-005',
    createdAt: '1794562500000',
    expressionSnapshot: '1500 - 18%',
    resultSnapshot: '1230',
  },
  {
    id: 'history-006',
    createdAt: '1794508200000',
    expressionSnapshot: '12 * 8 + 45',
    resultSnapshot: '141',
  },
  {
    id: 'history-007',
    createdAt: '1794329700000',
    expressionSnapshot: '999 / 3',
    resultSnapshot: '333',
  },
  {
    id: 'history-008',
    createdAt: '1794137100000',
    expressionSnapshot: '250 + 10% * 250',
    resultSnapshot: '275',
  },
  {
    id: 'history-009',
    createdAt: '1793792400000',
    expressionSnapshot: '45.75 * 4',
    resultSnapshot: '183',
  },
  {
    id: 'history-010',
    createdAt: '1793175300000',
    expressionSnapshot: '1000 - 275 / 5',
    resultSnapshot: '945',
  },
];