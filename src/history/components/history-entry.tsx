import { usePodBiding } from '../../lib/pod/hooks';
import { selectEntry } from '../actions';
import type { HistoryEntry } from '../model';
import { $selectedHistoryEntryPod } from '../state';
import { ContextMenu } from './context-menu';
import './styles.css';

type HistoryEntryProps = {
  entry: HistoryEntry;
};

export function HistoryEntry({ entry }: HistoryEntryProps) {
  usePodBiding($selectedHistoryEntryPod);
  const selectedClass = `${$selectedHistoryEntryPod.value === entry.id ? 'selected' : ''}`;
  return (
    <li className={`history-entry ${selectedClass}`}>
      <ContextMenu entry={entry}>
        <button
          onClick={() => selectEntry(entry.id)}
          className={`history-entry-button ${selectedClass}`}
        >
          <span className='history-entry-overline'>{entry.expressionSnapshot}</span>
          <span className='history-entry-content'>{entry.resultSnapshot}</span>
        </button>
      </ContextMenu>
    </li>
  );
}