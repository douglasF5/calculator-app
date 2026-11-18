import { ScrollArea } from '@base-ui/react';
import { Scrollabar } from '../../components/scroll-area/scroll-area';

export function ResultContent({ result }: { result: string; }) {
  return (
    <ScrollArea.Root className='scroll-area-root horizontal'>
      <ScrollArea.Viewport className='scroll-area-viewport horizontal scroll-area-fade-inline'>
        <ScrollArea.Content className='result-string'>
          {result}
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <Scrollabar orientation='horizontal' />
    </ScrollArea.Root>
  );
}