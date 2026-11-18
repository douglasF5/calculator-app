import './App.css';
import { useKeyboardKeys } from './calculator/events';
import { HistoryPanel } from './history/components/history-panel';
import { KeyPad } from './calculator/components/key-pad';
import { PreviewArea } from './calculator/components/preview-area';
import { useEffect } from 'react';
import { historyLocalStorageLog } from './log';
import { loadHistory, saveHistory } from './history/actions';
import { LogsPanel } from './ui-logger/components/logs-panel';
import { AppHeader } from './header/header';
import { Toolbar } from './calculator/components/toolbar/toolbar';

function App() {
  // Bind keyboard events
  useKeyboardKeys();
  // Load/save history data
  useEffect(() => {
    historyLocalStorageLog.info('Loading history...');
    loadHistory();
    window.addEventListener('unload', saveHistory);
    return () => {
      window.removeEventListener('unload', saveHistory);
    };
  }, []);

  return (
    <div className="page-container dotted-background">
      <AppHeader />
      <main className="page-main">
        <section className="section-container">
          <div className="calculator-container">
            <HistoryPanel />
            <div className="calculations-panel">
              <Toolbar />
              <PreviewArea />
              <KeyPad />
            </div>
          </div>
        </section>
        <LogsPanel />
      </main>
    </div>
  );
}

export default App;
