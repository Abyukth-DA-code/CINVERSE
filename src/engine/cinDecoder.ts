import { validateCin } from './cinValidator';
import type { CinDecodeOptions, CinDecodeResult } from './types';

/**
 * Decodes an Indian 21-character Corporate Identification Number (CIN).
 * Performs normalization, structural parsing, dictionary lookup, and validation
 * without making any external or simulated MCA registry calls.
 */
export function decodeCin(
  rawInput: string,
  options?: CinDecodeOptions,
): CinDecodeResult {
  return validateCin(rawInput, options);
}
