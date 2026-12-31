import { decodeCin } from './cinDecoder';
import { validateLlpin } from './llpinValidator';
import type { CinDecodeOptions, ValidationStatus } from './types';

export const MAX_BULK_LINES = 500;

export type DetectedIdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';

export interface BulkIdentifierRow {
  lineNumber: number;
  originalInput: string;
  normalizedIdentifier: string;
  identifierType: DetectedIdentifierType;
  entityType: 'Company' | 'LLP' | 'Unknown';
  isValidFormat: boolean;
  validationStatus: ValidationStatus;
  diagnosticSummary: string;
  errorCodes: string[];
  warningCodes: string[];
  listingStatus: string;
  state: string;
  incorporationYear: string;
  companyClassification: string;
  isDuplicate: boolean;
  mcaRegistryVerified: false;
}

export interface BulkCheckSummary {
  totalProcessed: number;
  cinCount: number;
  llpinCount: number;
  unknownCount: number;
  validFormatCount: number;
  invalidFormatCount: number;
  duplicateCount: number;
}

export interface BulkCheckResult {
  rows: BulkIdentifierRow[];
  summary: BulkCheckSummary;
  truncated: boolean;
  totalNonEmptyLines: number;
  maxBatchLimit: number;
  mcaRegistryVerified: false;
}

const LLPIN_HEURISTIC = /^[A-Z]{3}[0-9]{4}$/;
const CIN_PREFIX_HEURISTIC = /^[LU][0-9]/;

/**
 * Classifies a normalized non-empty identifier line as CIN, LLPIN, or UNKNOWN
 * based on structural shape before routing to the dedicated validator.
 */
export function detectIdentifierType(
  normalizedInput: string,
): DetectedIdentifierType {
  if (
    normalizedInput.length === 21 ||
    (normalizedInput.length >= 10 && CIN_PREFIX_HEURISTIC.test(normalizedInput))
  ) {
    return 'CIN';
  }

  if (
    (normalizedInput.includes('-') && normalizedInput.length <= 12) ||
    LLPIN_HEURISTIC.test(normalizedInput) ||
    (normalizedInput.length === 8 && /^[A-Z]{3}/.test(normalizedInput))
  ) {
    return 'LLPIN';
  }

  return 'UNKNOWN';
}

/**
 * Processes a multiline batch of Indian CINs and LLPINs (one per line).
 * Blank lines are ignored; all non-empty lines are preserved and reported.
 */
export function checkBulkIdentifiers(
  rawMultilineInput: string,
  options?: CinDecodeOptions,
): BulkCheckResult {
  const lines = rawMultilineInput.split(/\r?\n/);
  const seenNormalized = new Set<string>();
  const rows: BulkIdentifierRow[] = [];

  let cinCount = 0;
  let llpinCount = 0;
  let unknownCount = 0;
  let validFormatCount = 0;
  let duplicateCount = 0;
  let totalNonEmptyLines = 0;
  let truncated = false;

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      return;
    }

    totalNonEmptyLines += 1;
    if (rows.length >= MAX_BULK_LINES) {
      truncated = true;
      return;
    }

    const normalized = trimmed.toUpperCase();
    const isDuplicate = seenNormalized.has(normalized);
    seenNormalized.add(normalized);
    if (isDuplicate) {
      duplicateCount += 1;
    }

    const identifierType = detectIdentifierType(normalized);

    if (identifierType === 'CIN') {
      cinCount += 1;
      const cinResult = decodeCin(line, options);
      const isValidFormat =
        cinResult.validationStatus === 'FORMAT_VALID' ||
        cinResult.validationStatus === 'PARTIALLY_DECODABLE';
      if (isValidFormat) {
        validFormatCount += 1;
      }

      const errorCodes = cinResult.errors.map((e) => e.code);
      const warningCodes = cinResult.warnings.map((w) => w.code);
      const firstIssue = cinResult.errors[0] ?? cinResult.warnings[0];

      rows.push({
        lineNumber: index + 1,
        originalInput: line,
        normalizedIdentifier: cinResult.normalizedCin,
        identifierType: 'CIN',
        entityType: 'Company',
        isValidFormat,
        validationStatus: cinResult.validationStatus,
        diagnosticSummary: firstIssue
          ? `${firstIssue.code}: ${firstIssue.message}`
          : 'All CIN segments match verified format specifications.',
        errorCodes,
        warningCodes,
        listingStatus: cinResult.segments?.listingStatus.label ?? '—',
        state:
          cinResult.segments?.stateCode.label ??
          (cinResult.segments?.stateCode.confidence === 'unsupported' ||
          cinResult.segments?.stateCode.confidence === 'uncertain'
            ? `${cinResult.segments.stateCode.code} (Unsupported)`
            : '—'),
        incorporationYear: cinResult.segments?.incorporationYear.label ?? '—',
        companyClassification:
          cinResult.segments?.companyClassification.label ??
          (cinResult.segments?.companyClassification.confidence === 'unsupported' ||
          cinResult.segments?.companyClassification.confidence === 'uncertain'
            ? `${cinResult.segments.companyClassification.code} (Unsupported)`
            : '—'),
        isDuplicate,
        mcaRegistryVerified: false,
      });
      return;
    }

    if (identifierType === 'LLPIN') {
      llpinCount += 1;
      const llpinResult = validateLlpin(line);
      if (llpinResult.isValidFormat) {
        validFormatCount += 1;
      }

      const firstError = llpinResult.errors[0];

      rows.push({
        lineNumber: index + 1,
        originalInput: line,
        normalizedIdentifier: llpinResult.normalizedLlpin,
        identifierType: 'LLPIN',
        entityType: 'LLP',
        isValidFormat: llpinResult.isValidFormat,
        validationStatus: llpinResult.validationStatus,
        diagnosticSummary: firstError
          ? `${firstError.code}: ${firstError.message}`
          : 'Matches canonical AAA-1234 LLPIN format.',
        errorCodes: llpinResult.errors.map((e) => e.code),
        warningCodes: [],
        listingStatus: 'Not applicable',
        state: 'Not encoded',
        incorporationYear: 'Not encoded',
        companyClassification: 'Not applicable',
        isDuplicate,
        mcaRegistryVerified: false,
      });
      return;
    }

    unknownCount += 1;
    rows.push({
      lineNumber: index + 1,
      originalInput: line,
      normalizedIdentifier: normalized,
      identifierType: 'UNKNOWN',
      entityType: 'Unknown',
      isValidFormat: false,
      validationStatus: 'INVALID_STRUCTURE',
      diagnosticSummary:
        'UNRECOGNIZED_IDENTIFIER_FORMAT: Input does not match a 21-character CIN or an 8-character AAA-1234 LLPIN.',
      errorCodes: ['UNRECOGNIZED_IDENTIFIER_FORMAT'],
      warningCodes: [],
      listingStatus: '—',
      state: '—',
      incorporationYear: '—',
      companyClassification: '—',
      isDuplicate,
      mcaRegistryVerified: false,
    });
  });

  const totalProcessed = rows.length;

  return {
    rows,
    summary: {
      totalProcessed,
      cinCount,
      llpinCount,
      unknownCount,
      validFormatCount,
      invalidFormatCount: totalProcessed - validFormatCount,
      duplicateCount,
    },
    truncated,
    totalNonEmptyLines,
    maxBatchLimit: MAX_BULK_LINES,
    mcaRegistryVerified: false,
  };
}
