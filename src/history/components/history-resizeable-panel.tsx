import { usePodBiding } from '../../lib/pod/hooks';
import { $isHistoryPanelOpenPod } from '../state';
import './styles.css';

type HistoryResizeablePanelProps = {
  children: React.ReactNode;
};

export function HistoryResizeablePanel({ children }: HistoryResizeablePanelProps) {
  usePodBiding($isHistoryPanelOpenPod);
  return (
    <div className={`history-panel-resizeable-container ${$isHistoryPanelOpenPod.value ? 'open' : 'closed'}`}>
      {children}
    </div>
  );
}