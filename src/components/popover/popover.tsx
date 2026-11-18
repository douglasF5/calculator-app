import { Popover as BUiPopover } from '@base-ui/react/popover';
import './styles.css';

export function Popover({ children, trigger }: { children: React.ReactNode; trigger: React.ReactNode; }) {
  return (
    <BUiPopover.Root>
      {trigger}
      <BUiPopover.Portal>
        <BUiPopover.Backdrop className='popover-backdrop' />
        <BUiPopover.Positioner className='popover-positioner' sideOffset={8} align='end'>
          <BUiPopover.Popup className='popover-popup'>
            {children}
          </BUiPopover.Popup>
        </BUiPopover.Positioner>
      </BUiPopover.Portal>
    </BUiPopover.Root>
  );
}