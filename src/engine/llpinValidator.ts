import { createError, resolveSources } from './errorHandler';
import type { EngineIssue, SourceReference } from './types';

export const LLPIN_LENGTH = 8; // AAA-1234 (7 alphanumeric + 1 hyphen)
const LLPIN_ALLOWED_CHARS = /^[A-Z0-9-]+$/;
const LLPIN_PREFIX_PATTERN = /^[A-Z]{3}$/;
const LLPIN_SERIAL_PATTERN = /^[0-9]{4}$/;
const LLPIN_WITHOUT_HYPHEN_PATTERN = /^[A-Z]{3}[0-9]{4}$/;

export interface LlpinValidationResult {
  originalInput: string;
  normalizedLlpin: string;
  identifierType: 'LLPIN';
  entityType: 'LLP';
  isValidFormat: boolean;
  validationStatus: 'FORMAT_VALID' | 'INVALID_STRUCTURE';
  mcaRegistryVerified: false;
  errors: EngineIssue[];
  warnings: EngineIssue[];
  sources: SourceReference[];
}

/**
 * Validates an Indian Limited Liability Partnership Identification Number (LLPIN)
 * against the canonical AAA-1234 structural format.
 * Kept strictly separate from CIN validation logic.
 */
export function validateLlpin(rawInput: string): LlpinValidationResult {
  const normalizedLlpin = rawInput.trim().toUpperCase();
  const errors: EngineIssue[] = [];
  const warnings: EngineIssue[] = [];
  const sources = resolveSources(['mca-portal']);

  if (normalizedLlpin.length === 0) {
    errors.push(
      createError('EMPTY_INPUT', 'LLPIN input cannot be empty or whitespace-only.', {
        actualValue: rawInput,
        expected: 'AAA-1234 (8 characters including hyphen)',
      }),
    );
    return {
      originalInput: rawInput,
      normalizedLlpin,
      identifierType: 'LLPIN',
      entityType: 'LLP',
      isValidFormat: false,
      validationStatus: 'INVALID_STRUCTURE',
      mcaRegistryVerified: false,
      errors,
      warnings,
      sources,
    };
  }

  if (!LLPIN_ALLOWED_CHARS.test(normalizedLlpin)) {
    errors.push(
      createError(
        'INVALID_LLPIN_CHARACTERS',
        'LLPIN must contain only ASCII letters (A-Z), digits (0-9), and a hyphen separator (-).',
        {
          actualValue: normalizedLlpin,
          expected: 'AAA-1234',
        },
      ),
    );
  }

  if (normalizedLlpin.length !== LLPIN_LENGTH) {
    const missingHyphenHint = LLPIN_WITHOUT_HYPHEN_PATTERN.test(normalizedLlpin)
      ? ' Missing mandatory hyphen delimiter (expected AAA-1234).'
      : '';
    errors.push(
      createError(
        'INVALID_LLPIN_LENGTH',
        `LLPIN must be exactly ${LLPIN_LENGTH} characters in AAA-1234 format (received ${normalizedLlpin.length}).${missingHyphenHint}`,
        {
          actualValue: String(normalizedLlpin.length),
          expected: `${LLPIN_LENGTH} (AAA-1234)`,
        },
      ),
    );
    return {
      originalInput: rawInput,
      normalizedLlpin,
      identifierType: 'LLPIN',
      entityType: 'LLP',
      isValidFormat: false,
      validationStatus: 'INVALID_STRUCTURE',
      mcaRegistryVerified: false,
      errors,
      warnings,
      sources,
    };
  }

  const prefix = normalizedLlpin.slice(0, 3);
  const separator = normalizedLlpin.slice(3, 4);
  const serial = normalizedLlpin.slice(4, 8);

  if (!LLPIN_PREFIX_PATTERN.test(prefix)) {
    errors.push(
      createError(
        'INVALID_LLPIN_PREFIX',
        `LLPIN prefix "${prefix}" (positions 1-3) must be 3 uppercase letters (A-Z).`,
        {
          actualValue: prefix,
          expected: '3 uppercase letters (AAA)',
        },
      ),
    );
  }

  if (separator !== '-') {
    errors.push(
      createError(
        'INVALID_LLPIN_SEPARATOR',
        `LLPIN character at position 4 ("${separator}") must be a hyphen (-).`,
        {
          actualValue: separator,
          expected: '-',
        },
      ),
    );
  }

  if (!LLPIN_SERIAL_PATTERN.test(serial)) {
    errors.push(
      createError(
        'INVALID_LLPIN_SERIAL',
        `LLPIN serial "${serial}" (positions 5-8) must be 4 numeric digits (0-9).`,
        {
          actualValue: serial,
          expected: '4 digits (0000-9999)',
        },
      ),
    );
  }

  const isValidFormat = errors.length === 0;

  return {
    originalInput: rawInput,
    normalizedLlpin,
    identifierType: 'LLPIN',
    entityType: 'LLP',
    isValidFormat,
    validationStatus: isValidFormat ? 'FORMAT_VALID' : 'INVALID_STRUCTURE',
    mcaRegistryVerified: false,
    errors,
    warnings,
    sources,
  };
}
