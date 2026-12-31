import { describe, expect, it } from 'vitest';
import { decodeCin } from '../engine/cinDecoder';

describe('cinDecoder', () => {
  it('decodes L17110MH1973PLC019786 into verified segments while marking industry code unrecognized in dataset', () => {
    const result = decodeCin('L17110MH1973PLC019786', { currentYear: 2026 });

    expect(result.originalInput).toBe('L17110MH1973PLC019786');
    expect(result.normalizedCin).toBe('L17110MH1973PLC019786');
    expect(result.isStructurallyValid).toBe(true);
    expect(result.validationStatus).toBe('PARTIALLY_DECODABLE');
    expect(result.mcaRegistryVerified).toBe(false);

    expect(result.segments?.listingStatus.code).toBe('L');
    expect(result.segments?.listingStatus.label).toBe('Listed');
    expect(result.segments?.listingStatus.confidence).toBe('verified');

    expect(result.segments?.industryCode.code).toBe('17110');
    expect(result.segments?.industryCode.label).toBeNull();
    expect(result.segments?.industryCode.confidence).toBe('unrecognized_in_dataset');

    expect(result.segments?.stateCode.code).toBe('MH');
    expect(result.segments?.stateCode.label).toBe('Maharashtra');
    expect(result.segments?.stateCode.confidence).toBe('current');
    expect(result.segments?.stateCode.description).toBeUndefined();

    expect(result.segments?.incorporationYear.code).toBe('1973');
    expect(result.segments?.incorporationYear.value).toBe(1973);
    expect(result.segments?.incorporationYear.confidence).toBe('structurally_valid');

    expect(result.segments?.companyClassification.code).toBe('PLC');
    expect(result.segments?.companyClassification.label).toBe('Public Limited Company');
    expect(result.segments?.companyClassification.confidence).toBe('verified');

    expect(result.segments?.rocNumber.code).toBe('019786');
    expect(result.segments?.rocNumber.isSupported).toBe(true);
    expect(result.segments?.rocNumber.confidence).toBe('structurally_valid');
  });

  it('normalizes lowercase and outer whitespace during decoding', () => {
    const result = decodeCin('  u72900ka2015opc081234  ', { currentYear: 2026 });

    expect(result.originalInput).toBe('  u72900ka2015opc081234  ');
    expect(result.normalizedCin).toBe('U72900KA2015OPC081234');
    expect(result.isStructurallyValid).toBe(true);
    expect(result.segments?.listingStatus.label).toBe('Unlisted');
    expect(result.segments?.stateCode.label).toBe('Karnataka');
    expect(result.segments?.companyClassification.label).toBe('One Person Company');
    expect(result.mcaRegistryVerified).toBe(false);
  });

  it('handles historical jurisdictions without silently rewriting them to current codes', () => {
    const result = decodeCin('U01111OR1998PTC005432', { currentYear: 2026 });

    expect(result.isStructurallyValid).toBe(true);
    expect(result.segments?.stateCode.code).toBe('OR');
    expect(result.segments?.stateCode.confidence).toBe('historical');
    expect(result.segments?.stateCode.label).toContain('Odisha');
    expect(result.warnings.some((w) => w.code === 'HISTORICAL_STATE_CODE')).toBe(
      true,
    );
  });

  it('returns FORMAT_VALID when a matching NIC dataset entry is supplied and never implies MCA verification', () => {
    const result = decodeCin('L17110MH1973PLC019786', {
      currentYear: 2026,
      industryCodes: {
        '17110': {
          code: '17110',
          description: 'Preparation and spinning of textile fibers including weaving',
          nicVersion: 'NIC-2004',
          sourceIds: ['mospi-nic'],
        },
      },
    });

    expect(result.validationStatus).toBe('FORMAT_VALID');
    expect(result.segments?.industryCode.confidence).toBe('verified');
    expect(result.segments?.industryCode.isSupported).toBe(true);
    expect(result.mcaRegistryVerified).toBe(false);
    expect(result.sources.length).toBeGreaterThan(0);
  });
});
