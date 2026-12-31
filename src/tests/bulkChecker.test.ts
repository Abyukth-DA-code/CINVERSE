import { describe, expect, it } from 'vitest';
import { checkBulkIdentifiers } from '../engine/bulkChecker';

describe('bulkChecker', () => {
  it('processes a mixed batch of CINs and LLPINs, ignores blank lines, and tracks duplicates', () => {
    const input = [
      '',
      '  l17110mh1973plc019786  ',
      '   ',
      'aab-1234',
      'L17110MH1973PLC019786',
      '123-ABCD',
      'X17110MH1973PLC019786',
      'BAD_TOKEN',
    ].join('\n');

    const result = checkBulkIdentifiers(input, { currentYear: 2026 });

    expect(result.mcaRegistryVerified).toBe(false);
    expect(result.summary).toEqual({
      totalProcessed: 6,
      cinCount: 3,
      llpinCount: 2,
      unknownCount: 1,
      validFormatCount: 3,
      invalidFormatCount: 3,
      duplicateCount: 1,
    });

    const [cin1, llpin1, cinDup, badLlpin, badCin, unknownRow] = result.rows;

    // 1. Valid (partially decodable) CIN
    expect(cin1.identifierType).toBe('CIN');
    expect(cin1.normalizedIdentifier).toBe('L17110MH1973PLC019786');
    expect(cin1.isValidFormat).toBe(true);
    expect(cin1.listingStatus).toBe('Listed');
    expect(cin1.state).toBe('Maharashtra');
    expect(cin1.incorporationYear).toBe('1973');
    expect(cin1.companyClassification).toBe('Public Limited Company');
    expect(cin1.isDuplicate).toBe(false);

    // 2. Valid LLPIN with explicit Not applicable / Not encoded fields
    expect(llpin1.identifierType).toBe('LLPIN');
    expect(llpin1.entityType).toBe('LLP');
    expect(llpin1.normalizedIdentifier).toBe('AAB-1234');
    expect(llpin1.isValidFormat).toBe(true);
    expect(llpin1.listingStatus).toBe('Not applicable');
    expect(llpin1.state).toBe('Not encoded');
    expect(llpin1.incorporationYear).toBe('Not encoded');
    expect(llpin1.companyClassification).toBe('Not applicable');

    // 3. Duplicate CIN
    expect(cinDup.isDuplicate).toBe(true);

    // 4. Invalid LLPIN
    expect(badLlpin.identifierType).toBe('LLPIN');
    expect(badLlpin.isValidFormat).toBe(false);
    expect(badLlpin.errorCodes).toContain('INVALID_LLPIN_PREFIX');
    expect(badLlpin.errorCodes).toContain('INVALID_LLPIN_SERIAL');

    // 5. Invalid CIN
    expect(badCin.identifierType).toBe('CIN');
    expect(badCin.isValidFormat).toBe(false);
    expect(badCin.errorCodes).toContain('INVALID_LISTING_STATUS');

    // 6. Unknown identifier
    expect(unknownRow.identifierType).toBe('UNKNOWN');
    expect(unknownRow.isValidFormat).toBe(false);
    expect(unknownRow.errorCodes).toContain('UNRECOGNIZED_IDENTIFIER_FORMAT');
  });

  it('handles AAB-4321, AAB4321 without hyphen, random 8-char input, arbitrary text, and empty input accurately', () => {
    const emptyResult = checkBulkIdentifiers('   \n\n  ');
    expect(emptyResult.rows).toHaveLength(0);
    expect(emptyResult.summary.totalProcessed).toBe(0);

    const result = checkBulkIdentifiers(
      [
        'AAB-4321',
        'aab-4321',
        'AAB4321',
        '12345678',
        'arbitrary text here',
      ].join('\n'),
    );

    expect(result.summary.totalProcessed).toBe(5);
    expect(result.summary.llpinCount).toBe(3);
    expect(result.summary.unknownCount).toBe(2);
    expect(result.summary.validFormatCount).toBe(2);
    expect(result.summary.invalidFormatCount).toBe(3);
    expect(result.summary.duplicateCount).toBe(1);

    const [validLlpin, dupLowerLlpin, missingHyphen, randomEight, arbitraryText] =
      result.rows;

    expect(validLlpin.isValidFormat).toBe(true);
    expect(validLlpin.isDuplicate).toBe(false);

    expect(dupLowerLlpin.isValidFormat).toBe(true);
    expect(dupLowerLlpin.isDuplicate).toBe(true);

    expect(missingHyphen.identifierType).toBe('LLPIN');
    expect(missingHyphen.isValidFormat).toBe(false);
    expect(missingHyphen.errorCodes).toContain('INVALID_LLPIN_LENGTH');

    expect(randomEight.identifierType).toBe('UNKNOWN');
    expect(randomEight.isValidFormat).toBe(false);
    expect(randomEight.errorCodes).toContain('UNRECOGNIZED_IDENTIFIER_FORMAT');

    expect(arbitraryText.identifierType).toBe('UNKNOWN');
    expect(arbitraryText.isValidFormat).toBe(false);
  });

  it('safely caps very large pasted batches at MAX_BULK_LINES and flags truncation', () => {
    const lines = Array.from({ length: 505 }, (_, i) => {
      const serial = String(i + 1000).padStart(4, '0');
      return `AAB-${serial}`;
    });

    const result = checkBulkIdentifiers(lines.join('\n'));

    expect(result.truncated).toBe(true);
    expect(result.totalNonEmptyLines).toBe(505);
    expect(result.rows).toHaveLength(500);
    expect(result.summary.totalProcessed).toBe(500);
    expect(result.summary.llpinCount).toBe(500);
    expect(result.summary.validFormatCount).toBe(500);
  });
});
