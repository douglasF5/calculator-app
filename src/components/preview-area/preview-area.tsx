import { usePodValue } from '../../lib/pod/hooks';
import { previewPod } from './state';
import './styles.css';

export function PreviewArea() {
  const preview = usePodValue(previewPod);
  return (
    <div className="preview-area">
      <span>{preview}</span>
    </div>
  );
}