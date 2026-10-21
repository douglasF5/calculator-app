import { createPod } from '../../lib/pod/pod';
import { decimalSeparator, numberWithDecimalSeparatorRegex } from '../../model/model';

// Store
export const defaultPreviewValue = '0';
export const previewPod = createPod(defaultPreviewValue);

// Utils
export function currentNumberContainsDecimalSeparator(input: unknown) {
  // Case: input is not a string
  if (!(typeof input === 'string')) return false;

  // Step: find the beginning of the current number segment
  let $i = input.length - 1;
  while ($i >= 0 && numberWithDecimalSeparatorRegex.test(input[$i])) {
    $i--;
  }

  // Step: checks if the number segment contains the separator
  return !input.includes(decimalSeparator, $i);
}