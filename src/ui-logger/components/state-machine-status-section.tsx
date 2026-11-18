import { ArrowRightIcon } from '@phosphor-icons/react';
import { $stateMachinePod } from '../../calculator/input-state-machine';
import { Popover as BUiPopover } from '@base-ui/react';
import { LogItemBadge } from './log-item-badge';
import { Popover } from '../../components/popover/popover';

export function StateMachineStatusSection() {
  return (<div className='state-machine-section-container'>
    {$stateMachinePod.value.previous && (<>
      <StatusChip
        label={$stateMachinePod.value.previous!}
        variant='previous'
      />
      <ArrowRightIcon weight='bold' />
    </>)}
    <StatusChip
      label={$stateMachinePod.value.current}
      variant='current'
    />
    <span className='info-icon state-machine'>
      <Popover trigger={<BUiPopover.Trigger className='log-detail-card-trigger'><LogItemBadge type='info' /></BUiPopover.Trigger>}>
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>State Machine</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>The calculator can be in different states where certain operations will behave differently depending on the current state.</BUiPopover.Description>
          <ol className='popover-description-numbered-list'>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Default</span> – it represents a state with no math expression to evalutate.</li>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Composing</span> – the user is composing the math expression by inputting digits, operators, or the decimal separator.</li>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Result</span> – the math expression has evaluated and it produced a valid result.</li>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Exception</span> – an error has happened in calculator due to bad input, invalid expression, or fail to calculate a valid result.</li>
          </ol>
        </div>
      </Popover>
    </span>
  </div>);
}

type StatusChipProps = {
  variant: 'previous' | 'current';
  label: string;
};

function StatusChip({ label, variant }: StatusChipProps) {
  return <span className='state-machine-status-chip' data-variant={variant} data-state={label}>{label}</span>;
}