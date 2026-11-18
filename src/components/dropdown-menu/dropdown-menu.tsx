import { Menu as BUiMenu } from '@base-ui/react/menu';
import './styles.css';

type MenuProps = {
  children: React.ReactNode;
  trigger: React.ReactElement;
  align?: ("center" | "end" | "start") | undefined;
};

export function DropdownMenu({ children, trigger, align }: MenuProps) {
  return (
    <BUiMenu.Root>
      {trigger}
      <BUiMenu.Portal>
        <BUiMenu.Positioner sideOffset={4} align={align} >
          <BUiMenu.Popup className='menu-popup' >
            <BUiMenu.List>
              {children}
            </BUiMenu.List>
          </BUiMenu.Popup>
        </BUiMenu.Positioner>
      </BUiMenu.Portal>
    </BUiMenu.Root >
  );
}