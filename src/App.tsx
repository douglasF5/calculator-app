import { ClockIcon } from '@phosphor-icons/react';
import './App.css';
import { KeyPad } from './components/key-pad/key-pad';
import { MenuButton, SidebarButton } from './components/toolbar/toolbar';
import { useKeyboardKeys } from './actions/actions';
import { PreviewArea } from './components/preview-area/preview-area';

function App() {
  useKeyboardKeys();
  return (
    <main className="page-background">
      <section className="section-container">
        <h1>Calculator</h1>
        <div className="calculator-container">
          <div className="toolbar">
            <div className='toolbar-left-slot'>
              <SidebarButton />
            </div>
            <div className='toolbar-right-slot'>
              <MenuButton />
            </div>
          </div>
          <div className="history-panel">
            <div className="history-empty-state">
              <ClockIcon size={32} />
              <p>No History</p>
            </div>
          </div>
          <div className="calculations-panel">
            <PreviewArea />
            <KeyPad />
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
