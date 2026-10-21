import { createPod } from '../../lib/pod/pod';
import type { KeyDescriptor } from './model';

export const keyPressedPod = createPod<KeyDescriptor['name'] | null>(null);