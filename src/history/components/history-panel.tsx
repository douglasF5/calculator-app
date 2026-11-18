import { ClockIcon } from '@phosphor-icons/react';
import { usePodBiding } from '../../lib/pod/hooks';
import { $historyEntriesPod } from '../state';
import { isNullish } from '../../lib/is-nullish';
import './styles.css';
import '../../components/scroll-area/styles.css';
import { HistoryEntry } from './history-entry';
import { HistoryResizeablePanel } from './history-resizeable-panel';
import { Fragment } from 'react/jsx-runtime';
import { Scrollabar } from '../../components/scroll-area/scroll-area';
import { ScrollArea } from '@base-ui/react';

export function HistoryPanel() {
  usePodBiding($historyEntriesPod);
  return (
    <HistoryResizeablePanel>
      <div className="history-panel">
        {isNullish($historyEntriesPod.value)
          ? (
            <div className="empty-state">
              <ClockIcon size={32} />
              <p>No History</p>
            </div>
          )
          : <ScrollArea.Root className='scroll-area-root'>
            <ScrollArea.Viewport className='scroll-area-viewport scroll-area-fade-bottom'>
              <ScrollArea.Content className='history-entries-list-container'>
                <ul className='history-entries-list'>
                  {$historyEntriesPod.value.map(tuple => {
                    return (<Fragment key={tuple[0]}>
                      <p className='history-entries-group-header'>{tuple[0]}</p>
                      {tuple[1].map(entry => <HistoryEntry key={entry.id} entry={entry} />)}
                    </Fragment>);
                  })}
                </ul>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <Scrollabar />
          </ScrollArea.Root>
        }
      </div>
    </HistoryResizeablePanel>
  );
}