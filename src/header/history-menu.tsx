import { Menu as BUiMenu } from '@base-ui/react';
import { DropdownMenu } from '../components/dropdown-menu/dropdown-menu';
import { clearHistory, copyHistoryData, deleteSelectedEntry } from '../history/actions';
import { usePodBiding } from '../lib/pod/hooks';
import { $historyEntriesPod, $isHistoryPanelOpenPod, $selectedHistoryEntryPod } from '../history/state';
import { isNullish } from '../lib/is-nullish';
import { CopyIcon, TrashIcon } from '@phosphor-icons/react';

export function HistoryMenu() {
  usePodBiding($selectedHistoryEntryPod, $historyEntriesPod, $isHistoryPanelOpenPod);
  const hasHistoryEntrySelected = isNullish($selectedHistoryEntryPod.value);

  return (
    <DropdownMenu
      trigger={<BUiMenu.Trigger render={<button className='header-item'>History</button>} />}
      align='start'
    >
      <BUiMenu.Item
        label='delete history entry'
        className='menu-item'
        onClick={deleteSelectedEntry}
        disabled={hasHistoryEntrySelected}
      >
        <TrashIcon />
        Delete Entry
      </BUiMenu.Item>
      <BUiMenu.Item
        className='menu-item'
        label='Copy Result'
        onClick={() => copyHistoryData('result')}
        disabled={hasHistoryEntrySelected}
      >
        <CopyIcon />
        Copy Result
      </BUiMenu.Item>
      <BUiMenu.Item
        className='menu-item'
        label='Copy Expression'
        onClick={() => copyHistoryData('expression')}
        disabled={hasHistoryEntrySelected}
      >
        <CopyIcon />
        Copy Expression
      </BUiMenu.Item>
      <div className='menu-separator-container'>
        <BUiMenu.Separator className='menu-separator' />
      </div>
      <BUiMenu.Item
        label='clear history'
        className='menu-item'
        disabled={isNullish($historyEntriesPod.value)}
        onClick={() => clearHistory()}
      >
        Clear History
      </BUiMenu.Item>
      <div className='menu-separator-container'>
        <BUiMenu.Separator className='menu-separator' />
      </div>
      <BUiMenu.Item
        label='hide history panel'
        className='menu-item'
        onClick={() => $isHistoryPanelOpenPod.set(!$isHistoryPanelOpenPod.value)}
      >
        {`${$isHistoryPanelOpenPod.value ? 'Hide' : 'Show'} History Panel`}
      </BUiMenu.Item>
    </DropdownMenu>
  );
}