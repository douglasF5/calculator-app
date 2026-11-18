import { CalculatorIcon, CopyIcon, DotsThreeIcon, SidebarIcon, TrashIcon } from '@phosphor-icons/react';
import './styles.css';
import { ToolbarButton } from './button';
import { $isHistoryPanelOpenPod, $selectedHistoryEntryPod } from '../../../history/state';
import { usePodBiding } from '../../../lib/pod/hooks';
import { isNullish } from '../../../lib/is-nullish';
import { ModesMenu } from '../../../calculator/components/modes-menu';
import { copyHistoryData, deleteSelectedEntry } from '../../../history/actions';
import { DropdownMenu } from '../../../components/dropdown-menu/dropdown-menu';
import { Menu as BUiMenu } from '@base-ui/react/menu';

export function Toolbar() {
  usePodBiding($isHistoryPanelOpenPod, $selectedHistoryEntryPod);

  return (
    <div className="toolbar">
      <div className={`toolbar-left-slot${$isHistoryPanelOpenPod.value ? ' history-panel-open' : ''}`}>
        {!isNullish($selectedHistoryEntryPod.value) && (<DropdownMenu
          trigger={(
            <BUiMenu.Trigger
              render={(
                <ToolbarButton label='history actions' className='offset'>
                  <DotsThreeIcon weight='bold' />
                </ToolbarButton>
              )}
            />
          )}
          align='end'
        >
          <BUiMenu.Item
            label='delete history entry'
            className='menu-item'
            onClick={deleteSelectedEntry}
          >
            <TrashIcon />
            Delete Entry
          </BUiMenu.Item>
          <div className='menu-separator-container'>
            <BUiMenu.Separator className='menu-separator' />
          </div>
          <BUiMenu.Item
            className='menu-item'
            label='Copy Result'
            onClick={() => copyHistoryData('result')}>
            <CopyIcon />
            Copy Result
          </BUiMenu.Item>
          <BUiMenu.Item
            className='menu-item'
            label='Copy Expression'
            onClick={() => copyHistoryData('expression')}>
            <CopyIcon />
            Copy Expression
          </BUiMenu.Item>
        </DropdownMenu>)}
        <ToolbarButton label='toggle sidebar' onClick={() => {
          $isHistoryPanelOpenPod.set(!$isHistoryPanelOpenPod.value);
        }}>
          <SidebarIcon />
        </ToolbarButton>
      </div>
      <div className='toolbar-right-slot'>
        <ModesMenu>
          <ToolbarButton label='menu'>
            <CalculatorIcon weight='fill' />
          </ToolbarButton>
        </ModesMenu>
      </div>
    </div>
  );
}