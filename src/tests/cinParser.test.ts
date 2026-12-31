import { describe, expect, it } from 'vitest';
import {
  CIN_LENGTH,
  normalizeCinInput,
  parseCin,
} from '../engine/cinParser';

describe('cinParser', () => {
  it('normalizes lowercase input and trims leading/trailing whitespace while preserving rawInput', () => {
    const raw = '  l17110mh1973plc019786  ';
    const normalized = normalizeCinInput(raw);

    expect(normalized.rawInput).toBe(raw);
    expect(normalized.normalizedCin).toBe('L17110MH1973PLC019786');
    expect(normalized.wasTrimmed).toBe(true);
    expect(normalized.wasUppercased).toBe(true);
    expect(normalized.isEmpty).toBe(false);
  });

  it('parses a valid 21-character CIN into its 6 positional segments', () => {
    const result = parseCin('L17110MH1973PLC019786');

    expect(result.success).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.segments).toEqual({
      listingStatus: 'L',
      industryCode: '17110',
      stateCode: 'MH',
      incorporationYear: '1973',
      companyClassification: 'PLC',
      rocNumber: '019786',
    });
  });

  it('rejects empty and whitespace-only input with EMPTY_INPUT', () => {
    const emptyResult = parseCin('');
    const spacesResult = parseCin('   \t\n  ');

    expect(emptyResult.success).toBe(false);
    expect(emptyResult.segments).toBeNull();
    expect(emptyResult.errors[0]?.code).toBe('EMPTY_INPUT');

    expect(spacesResult.success).toBe(false);
    expect(spacesResult.segments).toBeNull();
    expect(spacesResult.errors[0]?.code).toBe('EMPTY_INPUT');
  });

  it('rejects short and long inputs with INVALID_LENGTH', () => {
    const shortResult = parseCin('L17110MH1973PLC');
    const longResult = parseCin('L17110MH1973PLC01978699');

    expect(shortResult.success).toBe(false);
    expect(shortResult.segments).toBeNull();
    expect(shortResult.errors.map((e) => e.code)).toContain('INVALID_LENGTH');
    expect(shortResult.errors[0]?.actualValue).toBe('15');
    expect(shortResult.errors[0]?.expected).toBe(String(CIN_LENGTH));

    expect(longResult.success).toBe(false);
    expect(longResult.segments).toBeNull();
    expect(longResult.errors.map((e) => e.code)).toContain('INVALID_LENGTH');
    expect(longResult.errors[0]?.actualValue).toBe('23');
  });

  it('rejects invalid characters such as hyphens or internal spaces', () => {
    const withHyphen = parseCin('L17110-MH1973PLC01978');
    const withSpace = parseCin('L17110 MH1973PLC01978');

    expect(withHyphen.success).toBe(false);
    expect(withHyphen.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS');

    expect(withSpace.success).toBe(false);
    expect(withSpace.errors.map((e) => e.code)).toContain('INVALID_CHARACTERS');
  });
});
