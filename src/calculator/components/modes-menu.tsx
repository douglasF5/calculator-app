import { Menu as BUiMenu } from '@base-ui/react/menu';
import { DropdownMenu } from '../../components/dropdown-menu/dropdown-menu';
import { CheckIcon, CodeIcon, FunctionIcon, MathOperationsIcon, TextSubscriptIcon } from '@phosphor-icons/react';

type MenuProps = {
  children: React.ReactElement;
};

type MenuElement = {
  type: 'item';
  isChecked: boolean;
  label: string;
  icon?: React.ReactElement;
  disabled?: boolean;
} | {
  type: 'separator';
};

const menuModel: MenuElement[] = [
  {
    type: 'item',
    label: 'Basic',
    isChecked: true,
    icon: <MathOperationsIcon weight='bold' />
  },
  {
    type: 'item',
    label: 'Scientific',
    isChecked: false,
    icon: <FunctionIcon weight='bold' />,
    disabled: true
  },
  {
    type: 'item',
    label: 'Programmer',
    isChecked: false,
    icon: <CodeIcon weight='bold' />,
    disabled: true
  },
  { type: 'separator' },
  {
    type: 'item',
    label: 'Math Notes...',
    isChecked: false,
    icon: <TextSubscriptIcon weight='bold' />,
    disabled: true
  },
  { type: 'separator' },
  {
    type: 'item',
    label: 'Convert',
    isChecked: false,
    disabled: true
  },
  {
    type: 'item',
    label: 'RPN Mode',
    isChecked: false,
    disabled: true
  },
];

export function ModesMenu({ children }: MenuProps) {
  return (
    <DropdownMenu trigger={<BUiMenu.Trigger render={children} />} align='end'>
      {menuModel.map((item, index) => {
        switch (item.type) {
          case 'item': {
            return (
              <BUiMenu.Item key={item.type + index} className='menu-item menu-check-item' disabled={item.disabled}>
                {item.isChecked && <CheckIcon weight='bold' className='menu-check-item-icon' />}
                <span className='menu-check-item-label'>
                  {item.icon}
                  {item.label}
                </span>
              </BUiMenu.Item>
            );
          }
          case 'separator': {
            return (
              <div key={item.type + index} className='menu-check-item-separator-container'>
                <BUiMenu.Separator className='menu-separator' />
              </div>
            );
          }
        }
      })}
    </DropdownMenu>

  );
}