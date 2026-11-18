import './styles.css';
import { HistoryMenu } from './history-menu';
import { LogsMenu } from './logs-menu';
import { Menubar } from '@base-ui/react';
import { AppNameMenu } from './app-name-menu';

export function AppHeader() {
  return (
    <header className="page-header">
      <h1 className='sr-only'>Calculator</h1>
      <Menubar>
        <AppNameMenu />
        <HistoryMenu />
        <LogsMenu />
      </Menubar>
    </header>
  );
}