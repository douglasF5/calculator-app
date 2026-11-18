import { CheckIcon, ExclamationMarkIcon, QuestionIcon, XIcon } from '@phosphor-icons/react';

type LogItemBadgeProps = {
  type: 'error' | 'success' | 'undeterminate' | 'info';
} | {
  type: 'count';
  count: number;
};

export function LogItemBadge(props: LogItemBadgeProps) {
  switch (props.type) {
    case 'error': {
      return (
        <span className='log-badge-container error'>
          <XIcon weight='bold' />
        </span>
      );
    }
    case 'success': {
      return (
        <span className='log-badge-container success'>
          <CheckIcon weight='bold' />
        </span>
      );
    }
    case 'undeterminate': {
      return (
        <span className='log-badge-container'>
          <QuestionIcon weight='bold' />
        </span>
      );
    }
    case 'count': {
      return (
        <span className='log-badge-container count'>
          {props.count}
        </span>
      );
    }
    case 'info': {
      return (
        <span className='log-badge-container info'>
          <ExclamationMarkIcon weight='bold' />
        </span>
      );
    }
  }
}