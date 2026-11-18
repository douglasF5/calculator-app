import { PlayIcon } from '@phosphor-icons/react';
import type { ErrorLog, Log } from '../models';
import { createContext, useContext } from 'react';
import type { Pod } from '../../lib/pod/pod';
import { usePod, usePodBiding } from '../../lib/pod/hooks';
import { LogItemBadge } from './log-item-badge';
import { isNullish } from '../../lib/is-nullish';
import { Popover } from '../../components/popover/popover';
import { Popover as BUiPopover } from '@base-ui/react';
import { LogDetailsCardContent } from './log-details-card';

// Log item parts
export function LogItem({ logData }: { logData: Log; }) {
  // == error log
  if (logData.logType === 'error') {
    const { cause, message } = logData as ErrorLog;
    return (
      <li className='log-item-container error borderless-container'>
        <div className='log-item-header'>
          <LogItemBadge type='error' />
          <span className='text-accent text-emphasized'>{cause}</span>
        </div>
        {!isNullish(message) && (
          <div className='left-indent'>
            <p className='log-item-message'>{message}</p>
          </div>
        )}
      </li>
    );
  }

  // == info logs
  switch (logData.type) {
    case 'input': {
      // == single entry
      if (logData.data.length === 1) {
        return (
          <li className='log-item-container'>
            <div className='log-item-header'>
              <span>Input: {logData.data.at(0)?.value}</span>
              <span className='info-icon'>
                <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                  <LogDetailsCardContent variant={logData.type} />
                </Popover>
              </span>
            </div>
          </li>
        );
      }
      // == multiple entries
      return (
        <ExpandableItem>
          <li className='log-item-container'>
            <div className='log-item-expandable-header'>
              <ExpandableItemTrigger>
                <LogItemBadge type='count' count={logData.data.length} />
                <span>Input</span>
              </ExpandableItemTrigger>
              <span className='info-icon'>
                <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                  <LogDetailsCardContent variant={logData.type} />
                </Popover>
              </span>
            </div>
            <ExpandableItemContent>
              <div className='left-indent'>
                <ul className='log-items-list-content-container sub-list-container left-indent'>
                  {logData.data.map((entry, index) => {
                    return (
                      <li key={entry.name + index} className='log-item-container'>
                        <div className='log-item-header'>
                          <span>{entry.name} {entry.value}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </ExpandableItemContent>
          </li>
        </ExpandableItem>
      );
    }
    case 'delete':
    case 'clear':
    case 'flipSign': {
      return (
        <li className='log-item-container'>
          <div className='log-item-header'>
            {logData.count > 1 && <LogItemBadge type='count' count={logData.count} />}
            <span>Action: {logData.type}</span>
            <span className='info-icon'>
              <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                <LogDetailsCardContent variant={logData.type} />
              </Popover>
            </span>
          </div>
        </li>
      );
    }
    case 'loadedHistory': {
      return (
        <li className='log-item-container'>
          <div className='log-item-header'>
            {logData.count > 1 && <LogItemBadge type='count' count={logData.count} />}
            <span>History: {logData.type}</span>
            <span className='info-icon'>
              <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                <LogDetailsCardContent variant={logData.type} />
              </Popover>
            </span>
          </div>
        </li>
      );
    }
    case 'selectHistoryEntry': {
      return (
        <ExpandableItem>
          <li className='log-item-container'>
            <div className='log-item-expandable-header'>
              <ExpandableItemTrigger>
                Selected history entry
              </ExpandableItemTrigger>
              <span className='info-icon'>
                <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                  <LogDetailsCardContent variant={logData.type} />
                </Popover>
              </span>
            </div>
            <ExpandableItemContent>
              <div className='left-indent'>
                <p>{logData.expression}={logData.result}</p>
              </div>
            </ExpandableItemContent>
          </li>
        </ExpandableItem>
      );
    }
    case 'evaluation': {
      const results = Object.entries(logData.steps)
        .reduce((draft, entry) => {
          if (entry[1] === true) {
            draft.passed++;
          } else if (entry[1] === false) {
            draft.failed++;
          }

          return draft;

        }, { passed: 0, failed: 0 });
      return (
        <ExpandableItem>
          <li className='log-item-container'>
            <div className='log-item-expandable-header'>
              <ExpandableItemTrigger>
                <span>Calculating... <span className='text-accent success'>{results.passed} passed</span>, <span className='text-accent error'>{results.failed} failed</span></span>
              </ExpandableItemTrigger>
              <span className='info-icon'>
                <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
                  <LogDetailsCardContent variant={logData.type} />
                </Popover>
              </span>
            </div>
            <ExpandableItemContent>
              <div className='left-indent'>
                <ul className='log-items-list-content-container sub-list-container left-indent'>
                  <li className={`log-item-container ${logData.steps.tokenization ? " success" : " error"}`}>
                    <div className='log-item-header'>
                      {logData.steps.tokenization === true
                        ? <LogItemBadge type='success' />
                        : logData.steps.tokenization === false
                          ? <LogItemBadge type='error' />
                          : <LogItemBadge type='undeterminate' />
                      }
                      <span className='text-accent'>Tokenization</span>
                    </div>
                  </li>
                  <li className={`log-item-container ${logData.steps.syntaxCheck ? " success" : " error"}`}>
                    <div className='log-item-header'>
                      {logData.steps.syntaxCheck === true
                        ? <LogItemBadge type='success' />
                        : logData.steps.syntaxCheck === false
                          ? <LogItemBadge type='error' />
                          : <LogItemBadge type='undeterminate' />
                      }
                      <span className='text-accent'>Syntax Validation</span>
                    </div>
                  </li>
                  <li className={`log-item-container ${logData.steps.evaluation ? " success" : " error"}`}>
                    <div className='log-item-header'>
                      {logData.steps.evaluation === true
                        ? <LogItemBadge type='success' />
                        : logData.steps.evaluation === false
                          ? <LogItemBadge type='error' />
                          : <LogItemBadge type='undeterminate' />
                      }
                      <span className='text-accent'>Evaluation</span>
                    </div>
                  </li>
                </ul>
              </div>
            </ExpandableItemContent>
          </li>
        </ExpandableItem>
      );
    }
  }
}

// Expandable item parts
const ExpandableItemContext = createContext({} as Pod<boolean>);
export function ExpandableItem({ children, defaultOpen }: { children: React.ReactNode; defaultOpen?: boolean; }) {
  const pod = usePod(defaultOpen ?? false);
  return (
    <ExpandableItemContext.Provider value={pod}>
      {children}
    </ExpandableItemContext.Provider>
  );
}

export function ExpandableItemTrigger({ children }: { children: React.ReactNode; }) {
  const pod = useContext(ExpandableItemContext);
  usePodBiding(pod);
  return (
    <button className='log-item-expandable-trigger' onClick={() => pod.set(!pod.value)}>
      <span className='log-badge-container' data-open={pod.value}>
        <PlayIcon size={8} weight='fill' />
      </span>
      {children}
    </button>
  );
}

export function ExpandableItemContent({ children }: { children: React.ReactNode; }) {
  const pod = useContext(ExpandableItemContext);
  usePodBiding(pod);
  if (!pod.value) return null;
  return children;
}