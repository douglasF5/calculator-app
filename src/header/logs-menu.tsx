import { Menu as BUiMenu } from '@base-ui/react';
import { DropdownMenu } from '../components/dropdown-menu/dropdown-menu';
import { usePodBiding } from '../lib/pod/hooks';
import { isNullish } from '../lib/is-nullish';
import { BroomIcon, CheckIcon } from '@phosphor-icons/react';
import { logFilterOptions } from '../ui-logger/models';
import { $hiddenLogTypes, $uiLogsList } from '../ui-logger/state';
import { clearLogs } from '../ui-logger/actions';
import { setHasAll } from '../lib/set-has-all';
import { addOrDeleteAll$ } from '../lib/set-add-or-delete-all';

export function LogsMenu() {
  usePodBiding($uiLogsList, $hiddenLogTypes);
  return (
    <DropdownMenu
      trigger={(<BUiMenu.Trigger
        render={<button className='header-item'>Logs</button>}
      />)}
      align='start'
    >
      {logFilterOptions.map(option => (
        <BUiMenu.CheckboxItem
          className='menu-item menu-check-item'
          checked={!setHasAll($hiddenLogTypes.value, ...option.filters)}
          onClick={() => {
            addOrDeleteAll$($hiddenLogTypes.value, ...option.filters);
            $hiddenLogTypes.notify();
          }}
        >
          <BUiMenu.CheckboxItemIndicator className='menu-check-item-icon menu-check-item-icon-container'>
            <CheckIcon weight='bold' />
          </BUiMenu.CheckboxItemIndicator>
          <span className='menu-check-item-label'>{option.label}</span>
        </BUiMenu.CheckboxItem>
      ))}
      <div className='menu-check-item-separator-container'>
        <BUiMenu.Separator className='menu-separator' />
      </div>
      <BUiMenu.Item
        label='delete history entry'
        className='menu-item menu-check-item'
        onClick={() => clearLogs()}
        disabled={isNullish($uiLogsList.value)}
      >
        <span className='menu-check-item-label'>
          <BroomIcon />
          Clear Logs
        </span>
      </BUiMenu.Item>
    </DropdownMenu>
  );
}