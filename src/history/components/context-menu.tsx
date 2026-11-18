import { ContextMenu as BUiContextMenu } from '@base-ui/react/context-menu';
import { CopyIcon } from '@phosphor-icons/react';
import { copyToClipBoard } from '../actions';
import type { HistoryEntry } from '../model';

type ContextMenuProps = {
  children: React.ReactElement;
  entry: HistoryEntry;
};
export function ContextMenu({ children, entry }: ContextMenuProps) {
  return (
    <BUiContextMenu.Root>
      <BUiContextMenu.Trigger render={children} />
      <BUiContextMenu.Portal>
        <BUiContextMenu.Positioner>
          <BUiContextMenu.Popup className='context-menu-popup'>
            <BUiContextMenu.Item
              className='context-menu-item'
              label='Copy Result'
              onClick={() => {
                copyToClipBoard(entry.resultSnapshot);
              }}>
              <CopyIcon />
              Copy Result
            </BUiContextMenu.Item>
            <BUiContextMenu.Item
              className='context-menu-item'
              label='Copy Expression'
              onClick={() => {
                copyToClipBoard(entry.expressionSnapshot);
              }}>
              <CopyIcon />
              Copy Expression
            </BUiContextMenu.Item>
          </BUiContextMenu.Popup>
        </BUiContextMenu.Positioner>
      </BUiContextMenu.Portal>
    </BUiContextMenu.Root>
  );
}