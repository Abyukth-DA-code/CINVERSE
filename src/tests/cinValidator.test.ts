import { describe, expect, it } from 'vitest';
import { validateCin } from '../engine/cinValidator';

describe('cinValidator', () => {
  it('flags invalid listing character at position 1 with field-level error', () => {
    const result = validateCin('X17110MH1973PLC019786');

    expect(result.isStructurallyValid).toBe(false);
    expect(result.validationStatus).toBe('INVALID_STRUCTURE');
    expect(result.mcaRegistryVerified).toBe(false);

    const listingError = result.errors.find((e) => e.segment === 'listingStatus');
    expect(listingError?.code).toBe('INVALID_LISTING_STATUS');
    expect(listingError?.actualValue).toBe('X');
  });

  it('flags non-numeric incorporation year as INVALID_YEAR_STRUCTURE', () => {
    const result = validateCin('L17110MH19ABPLC019786');

    expect(result.isStructurallyValid).toBe(false);
    expect(result.validationStatus).toBe('INVALID_STRUCTURE');

    const yearError = result.errors.find(
      (e) => e.segment === 'incorporationYear',
    );
    expect(yearError?.code).toBe('INVALID_YEAR_STRUCTURE');
    expect(yearError?.actualValue).toBe('19AB');
  });

  it('flags future incorporation year using deterministic currentYear option', () => {
    const result = validateCin('U62011KA2099PTC012345', { currentYear: 2026 });

    expect(result.isStructurallyValid).toBe(false);
    expect(result.validationStatus).toBe('INVALID_STRUCTURE');

    const yearError = result.errors.find(
      (e) => e.segment === 'incorporationYear',
    );
    expect(yearError?.code).toBe('FUTURE_INCORPORATION_YEAR');
    expect(yearError?.actualValue).toBe('2099');
  });

  it('flags all-zero and non-numeric ROC registration numbers', () => {
    const zeroRoc = validateCin('L17110MH1973PLC000000');
    const alphaRoc = validateCin('L17110MH1973PLC01978A');

    expect(zeroRoc.isStructurallyValid).toBe(false);
    expect(zeroRoc.validationStatus).toBe('INVALID_STRUCTURE');
    expect(
      zeroRoc.errors.find((e) => e.segment === 'rocNumber')?.code,
    ).toBe('INVALID_ROC_NUMBER');

    expect(alphaRoc.isStructurallyValid).toBe(false);
    expect(
      alphaRoc.errors.find((e) => e.segment === 'rocNumber')?.code,
    ).toBe('INVALID_ROC_NUMBER');
  });

  it('distinguishes unknown state code mapping from invalid structure', () => {
    const result = validateCin('U62011ZZ2020PTC012345', { currentYear: 2026 });

    expect(result.isStructurallyValid).toBe(true);
    expect(result.validationStatus).toBe('UNSUPPORTED_MAPPING');
    expect(result.unsupportedMappings).toEqual([
      expect.objectContaining({
        segment: 'stateCode',
        code: 'ZZ',
      }),
    ]);
    expect(result.errors.find((e) => e.code === 'UNRECOGNIZED_STATE_CODE')).toBeTruthy();
  });

  it('flags unsupported company classification codes and uncertain secondary codes', () => {
    const unknownClass = validateCin('U62011MH2020XYZ012345', {
      currentYear: 2026,
    });
    expect(unknownClass.isStructurallyValid).toBe(true);
    expect(unknownClass.validationStatus).toBe('UNSUPPORTED_MAPPING');
    expect(
      unknownClass.errors.find((e) => e.code === 'UNSUPPORTED_CLASSIFICATION_CODE'),
    ).toBeTruthy();

    const uncertainClass = validateCin('U62011MH2020FLC012345', {
      currentYear: 2026,
    });
    expect(uncertainClass.isStructurallyValid).toBe(true);
    expect(uncertainClass.validationStatus).toBe('UNSUPPORTED_MAPPING');
    expect(
      uncertainClass.warnings.find((w) => w.code === 'UNCERTAIN_CLASSIFICATION_CODE'),
    ).toBeTruthy();
    expect(uncertainClass.segments?.companyClassification.confidence).toBe('uncertain');
  });

  it('reports multiple simultaneous segment errors accurately', () => {
    const result = validateCin('X17A10M119ABPL1000000');

    expect(result.isStructurallyValid).toBe(false);
    expect(result.validationStatus).toBe('INVALID_STRUCTURE');

    const segmentsWithErrors = new Set(result.errors.map((e) => e.segment));
    expect(segmentsWithErrors).toContain('listingStatus');
    expect(segmentsWithErrors).toContain('industryCode');
    expect(segmentsWithErrors).toContain('stateCode');
    expect(segmentsWithErrors).toContain('incorporationYear');
    expect(segmentsWithErrors).toContain('companyClassification');
    expect(segmentsWithErrors).toContain('rocNumber');
  });
});
