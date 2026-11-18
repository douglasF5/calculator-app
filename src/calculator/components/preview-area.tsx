import { usePodBiding } from '../../lib/pod/hooks';
import { expressionSnapshotPod, previewPod } from '../../calculator/state';
import './styles.css';
import { ResultContent } from './result-content';

export function PreviewArea() {
  usePodBiding(previewPod, expressionSnapshotPod);
  return (
    <div className="preview-area">
      {expressionSnapshotPod.value && <span className="expression-snapshot">{expressionSnapshotPod.value}</span>}
      <ResultContent result={previewPod.value} />
    </div>
  );
}