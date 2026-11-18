import './styles.css';
import { $filteredLogsList, $hiddenLogTypes, $uiLogsList } from '../state';
import { LogItem } from './log-item';
import { ExclamationMarkIcon, TerminalWindowIcon } from '@phosphor-icons/react';
import { isNullish } from '../../lib/is-nullish';
import { usePodBiding } from '../../lib/pod/hooks';
import { StateMachineStatusSection } from './state-machine-status-section';
import { Scrollabar } from '../../components/scroll-area/scroll-area';
import { ScrollArea } from '@base-ui/react';

export function LogsPanel() {
  usePodBiding($uiLogsList, $hiddenLogTypes);
  return (
    <section className='logs-panel-container'>
      <div className='logs-panel-header-container'>
        <h2>Logs</h2>
        <p className='logs-panel-description'>Check out the logs below to understand better how the calculator works as you interact with it. Click on <span className='log-badge-container info inline'>
          <ExclamationMarkIcon weight='bold' />
        </span> to learn more about each log.</p>
      </div>
      <StateMachineStatusSection />
      {isNullish($filteredLogsList)
        ? (
          <div className="empty-state">
            <TerminalWindowIcon size={32} />
            <p>No Logs</p>
          </div>
        )
        : (
          <ScrollArea.Root className='scroll-area-root'>
            <ScrollArea.Viewport className='scroll-area-viewport scroll-area-fade-block'>
              <ScrollArea.Content>
                <ul className='log-items-list-content-container'>
                  {$filteredLogsList.map((log, index) => {
                    return <LogItem key={log.logType + index} logData={log} />;
                  })}
                </ul>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <Scrollabar />
          </ScrollArea.Root>
        )
      }
    </section>
  );
}