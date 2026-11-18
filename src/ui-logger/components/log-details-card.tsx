import type { InfoLog } from '../models';
import { Popover as BUiPopover } from '@base-ui/react';

export function LogDetailsCardContent({ variant }: { variant: InfoLog['type']; }) {
  switch (variant) {
    case 'input': {
      return (
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>Input</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>This type of log is triggered by inputting digits, operators, or the decimal separator.</BUiPopover.Description>
        </div>
      );
    }
    case 'delete':
    case 'clear':
    case 'flipSign': {
      return (
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>Action</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>It represents actions that affect the data such as clearing the math expression, flipping the sign of a number, or deleting a digit.</BUiPopover.Description>
        </div>
      );
    }
    case 'loadedHistory': {
      return (
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>Loaded History</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>History data has been successfully loaded when the application started.</BUiPopover.Description>
        </div>
      );
    }
    case 'evaluation': {
      return (
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>Calculating Result</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>The math expression went through the following evaluation steps:</BUiPopover.Description>
          <ol className='popover-description-numbered-list'>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Tokenization</span> – each digit, operator, and the decimal separator is converted into tokens (metadata valid internally).</li>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Syntax Check</span> – it checks if each token is in the correct position in the expression according to internal syntax rules.</li>
            <li className='popover-description-numbered-list-item'><span className='popover-description-emphasized-text'>Evaluation</span> – it applies math semantics to tokens and evaluate the expression producing a result.</li>
          </ol>
        </div>
      );
    }
    case 'selectHistoryEntry': {
      return (
        <div className='log-detail-card-content-container'>
          <BUiPopover.Title className='popover-title'>History Entry Selected</BUiPopover.Title>
          <BUiPopover.Description className='popover-description'>An entry has been selected in the History panel. Additional actions for that entry can be found in the more menu (three dots).</BUiPopover.Description>
        </div>
      );
    }
  }
}

function Chip({ label }: { label: string; }) {
  return <span>{label}</span>;
}