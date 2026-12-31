import { useCallback, useState } from 'react';
import { decodeCin } from '../engine/cinDecoder';
import type { CinDecodeOptions, CinDecodeResult } from '../engine/types';

export interface UseCinValidationReturn {
  input: string;
  result: CinDecodeResult | null;
  hasSubmitted: boolean;
  isValidating: boolean;
  setInput: (value: string) => void;
  validate: (overrideInput?: string) => CinDecodeResult;
  clearInput: () => void;
  reset: () => void;
}

/**
 * React hook integrating the pure TypeScript CIN decoding engine.
 * Validation runs on explicit submission (Decode button, Enter key, or sample load)
 * rather than on every keystroke, keeping input editing predictable.
 */
export function useCinValidation(
  options?: CinDecodeOptions,
): UseCinValidationReturn {
  const [input, setInputState] = useState('');
  const [result, setResult] = useState<CinDecodeResult | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  const setInput = useCallback((value: string) => {
    setInputState(value);
  }, []);

  const validate = useCallback(
    (overrideInput?: string): CinDecodeResult => {
      const target = overrideInput !== undefined ? overrideInput : input;
      if (overrideInput !== undefined) {
        setInputState(overrideInput);
      }

      setIsValidating(true);
      const decoded = decodeCin(target, options);
      setResult(decoded);
      setHasSubmitted(true);
      setIsValidating(false);

      return decoded;
    },
    [input, options],
  );

  const clearInput = useCallback(() => {
    setInputState('');
  }, []);

  const reset = useCallback(() => {
    setInputState('');
    setResult(null);
    setHasSubmitted(false);
    setIsValidating(false);
  }, []);

  return {
    input,
    result,
    hasSubmitted,
    isValidating,
    setInput,
    validate,
    clearInput,
    reset,
  };
}
