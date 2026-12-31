import { createError } from './errorHandler';
import type {
  CinParseResult,
  EngineIssue,
  NormalizedCinResult,
  ParsedCinSegments,
} from './types';

export const CIN_LENGTH = 21;
const ALPHANUMERIC_PATTERN = /^[A-Z0-9]+$/;

/**
 * Normalizes raw user input by trimming outer whitespace and uppercasing ASCII letters,
 * while preserving the original input string for auditability.
 */
export function normalizeCinInput(rawInput: string): NormalizedCinResult {
  const trimmed = rawInput.trim();
  const normalizedCin = trimmed.toUpperCase();

  return {
    rawInput,
    normalizedCin,
    wasTrimmed: trimmed !== rawInput,
    wasUppercased: normalizedCin !== trimmed,
    isEmpty: normalizedCin.length === 0,
  };
}

/**
 * Slices a 21-character normalized CIN string into its 6 positional segments.
 */
export function sliceCinSegments(normalizedCin: string): ParsedCinSegments {
  return {
    listingStatus: normalizedCin.slice(0, 1),
    industryCode: normalizedCin.slice(1, 6),
    stateCode: normalizedCin.slice(6, 8),
    incorporationYear: normalizedCin.slice(8, 12),
    companyClassification: normalizedCin.slice(12, 15),
    rocNumber: normalizedCin.slice(15, 21),
  };
}

/**
 * Parses raw CIN input into normalized metadata and positional segments.
 * Reports empty input, length mismatches, and invalid characters independently.
 */
export function parseCin(rawInput: string): CinParseResult {
  const normalized = normalizeCinInput(rawInput);
  const errors: EngineIssue[] = [];

  if (normalized.isEmpty) {
    errors.push(
      createError('EMPTY_INPUT', 'CIN input cannot be empty or whitespace-only.', {
        actualValue: rawInput,
        expected: '21-character alphanumeric CIN',
      }),
    );
    return {
      success: false,
      normalized,
      segments: null,
      errors,
    };
  }

  const { normalizedCin } = normalized;

  if (!ALPHANUMERIC_PATTERN.test(normalizedCin)) {
    errors.push(
      createError(
        'INVALID_CHARACTERS',
        'CIN must contain only ASCII letters (A-Z) and digits (0-9) with no internal spaces or symbols.',
        {
          actualValue: normalizedCin,
          expected: 'ASCII alphanumeric characters (A-Z, 0-9)',
        },
      ),
    );
  }

  if (normalizedCin.length !== CIN_LENGTH) {
    errors.push(
      createError(
        'INVALID_LENGTH',
        `CIN must be exactly ${CIN_LENGTH} characters long (received ${normalizedCin.length}).`,
        {
          actualValue: String(normalizedCin.length),
          expected: String(CIN_LENGTH),
        },
      ),
    );
    return {
      success: false,
      normalized,
      segments: null,
      errors,
    };
  }

  const segments = sliceCinSegments(normalizedCin);

  return {
    success: errors.length === 0,
    normalized,
    segments,
    errors,
  };
}
