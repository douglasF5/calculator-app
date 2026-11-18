import { BackspaceIcon, DivideIcon, EqualsIcon, MinusIcon, PercentIcon, PlusIcon, PlusMinusIcon, XIcon } from '@phosphor-icons/react';
import type { KeyDescriptor } from '../models/key-pad';
import { decimalSeparator } from '../models/model';
import { operatorNames, type OperatorName } from '../models/operators';

type KeyButtonProps = {
  children: React.ReactNode;
  className?: string;
  onClick: () => void;
};

// KeyButton
export function KeyButton({ children, className, onClick }: KeyButtonProps) {
  return <button className={className} onClick={onClick}>{children}</button>;
}

// ButtonGlyph
const operatorIcons: Record<OperatorName, React.ReactNode> = {
  [operatorNames.addition]: <PlusIcon weight='bold' />,
  [operatorNames.division]: <DivideIcon weight='bold' />,
  [operatorNames.multiplication]: <XIcon weight='bold' />,
  [operatorNames.subtraction]: <MinusIcon weight='bold' />,
  [operatorNames.percent]: <PercentIcon weight='bold' />,
};

export function ButtonGlyph({ keyDescriptor }: { keyDescriptor: KeyDescriptor; }) {
  switch (keyDescriptor.action) {
    case 'clearAll':
      return keyDescriptor.value;
    case 'delete':
      return <BackspaceIcon weight='bold' />;
    case 'flipSign':
      return <PlusMinusIcon weight='bold' />;
    case 'calculate':
      return <EqualsIcon weight='bold' />;
    case 'inputDigit':
      return keyDescriptor.value;
    case 'inputDecimalSeparator':
      return decimalSeparator;
    case 'inputOperator':
      return operatorIcons[keyDescriptor.name];
    case 'inputPercentOperator':
      return operatorIcons.percent;
  }
}