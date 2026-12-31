import { useCallback, useState } from 'react';
import {
  checkBulkIdentifiers,
  type BulkCheckResult,
} from '../engine/bulkChecker';
import type { CinDecodeOptions } from '../engine/types';

export const EXAMPLE_MIXED_BATCH = [
  'L17110MH1973PLC019786',
  'AAB-1234',
  '  u72900ka2015opc081234  ',
  'aas-2513',
  'INVALID_ID',
].join('\n');

export interface UseBulkCheckerReturn {
  input: string;
  result: BulkCheckResult | null;
  hasSubmitted: boolean;
  setInput: (value: string) => void;
  validateAll: (overrideInput?: string) => BulkCheckResult;
  reset: () => void;
}

export function useBulkChecker(
  options?: CinDecodeOptions,
): UseBulkCheckerReturn {
  const [input, setInputState] = useState('');
  const [result, setResult] = useState<BulkCheckResult | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const setInput = useCallback((value: string) => {
    setInputState(value);
  }, []);

  const validateAll = useCallback(
    (overrideInput?: string): BulkCheckResult => {
      const target = overrideInput !== undefined ? overrideInput : input;
      if (overrideInput !== undefined) {
        setInputState(overrideInput);
      }
      const checked = checkBulkIdentifiers(target, options);
      setResult(checked);
      setHasSubmitted(true);
      return checked;
    },
    [input, options],
  );

  const reset = useCallback(() => {
    setInputState('');
    setResult(null);
    setHasSubmitted(false);
  }, []);

  return {
    input,
    result,
    hasSubmitted,
    setInput,
    validateAll,
    reset,
  };
}
