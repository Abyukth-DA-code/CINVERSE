import { describe, expect, it } from 'vitest';
import { validateLlpin } from '../engine/llpinValidator';

describe('llpinValidator', () => {
  it('validates canonical uppercase LLPIN and never implies MCA verification', () => {
    const result = validateLlpin('AAB-1234');

    expect(result.isValidFormat).toBe(true);
    expect(result.validationStatus).toBe('FORMAT_VALID');
    expect(result.identifierType).toBe('LLPIN');
    expect(result.entityType).toBe('LLP');
    expect(result.normalizedLlpin).toBe('AAB-1234');
    expect(result.mcaRegistryVerified).toBe(false);
    expect(result.errors).toHaveLength(0);
  });

  it('normalizes lowercase letters and outer whitespace while preserving originalInput', () => {
    const result = validateLlpin('  aas-2513  ');

    expect(result.originalInput).toBe('  aas-2513  ');
    expect(result.normalizedLlpin).toBe('AAS-2513');
    expect(result.isValidFormat).toBe(true);
    expect(result.mcaRegistryVerified).toBe(false);
  });

  it('rejects empty and whitespace-only input with EMPTY_INPUT', () => {
    const empty = validateLlpin('');
    const spaces = validateLlpin('   ');

    expect(empty.isValidFormat).toBe(false);
    expect(empty.errors[0]?.code).toBe('EMPTY_INPUT');
    expect(spaces.isValidFormat).toBe(false);
    expect(spaces.errors[0]?.code).toBe('EMPTY_INPUT');
  });

  it('rejects missing hyphen (AAA1234) and wrong lengths with INVALID_LLPIN_LENGTH', () => {
    const noHyphen = validateLlpin('AAB1234');
    const tooLong = validateLlpin('AAB-12345');

    expect(noHyphen.isValidFormat).toBe(false);
    expect(noHyphen.errors[0]?.code).toBe('INVALID_LLPIN_LENGTH');
    expect(noHyphen.errors[0]?.message).toContain('AAA-1234');

    expect(tooLong.isValidFormat).toBe(false);
    expect(tooLong.errors[0]?.code).toBe('INVALID_LLPIN_LENGTH');
  });

  it('rejects invalid prefix, separator, serial, and disallowed characters', () => {
    const badPrefix = validateLlpin('1AB-1234');
    expect(badPrefix.isValidFormat).toBe(false);
    expect(badPrefix.errors.map((e) => e.code)).toContain('INVALID_LLPIN_PREFIX');

    const badSeparator = validateLlpin('AAB_1234');
    expect(badSeparator.isValidFormat).toBe(false);
    expect(badSeparator.errors.map((e) => e.code)).toContain(
      'INVALID_LLPIN_CHARACTERS',
    );
    expect(badSeparator.errors.map((e) => e.code)).toContain(
      'INVALID_LLPIN_SEPARATOR',
    );

    const badSerial = validateLlpin('AAB-12A4');
    expect(badSerial.isValidFormat).toBe(false);
    expect(badSerial.errors.map((e) => e.code)).toContain('INVALID_LLPIN_SERIAL');
  });
});
