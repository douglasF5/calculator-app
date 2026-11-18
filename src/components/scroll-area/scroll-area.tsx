import { ScrollArea } from '@base-ui/react';
import './styles.css';
import { joinStrings } from '../../lib/join-strings';

export function Scrollabar({ orientation }: { orientation?: "horizontal" | "vertical" | undefined; }) {
  return (
    <ScrollArea.Scrollbar className={joinStrings(', ', 'scroll-area-scrollbar', orientation === 'horizontal' ? orientation : '')} orientation={orientation}>
      <ScrollArea.Thumb className='scroll-area-thumb' />
    </ScrollArea.Scrollbar>
  );
}