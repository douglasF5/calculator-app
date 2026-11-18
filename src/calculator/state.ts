import type { KeyDescriptor } from './models/key-pad';
import { createPod } from '../lib/pod/pod';

export const defaultPreviewValue = '0';
export const previewPod = createPod(defaultPreviewValue);
export const expressionSnapshotPod = createPod<string | null>(null);
export const keyPressedPod = createPod<KeyDescriptor['name'] | null>(null);