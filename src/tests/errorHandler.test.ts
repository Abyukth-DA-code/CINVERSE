import { describe, expect, it } from 'vitest';
import {
  createError,
  createUnsupportedMapping,
  createWarning,
  deduplicateSources,
  resolveSources,
} from '../engine/errorHandler';

describe('errorHandler', () => {
  it('creates typed errors, warnings, and unsupported mapping objects', () => {
    const error = createError('INVALID_LENGTH', 'Expected 21 characters.', {
      actualValue: '10',
      expected: '21',
    });
    const warning = createWarning('HISTORICAL_STATE_CODE', 'Legacy code OR.', {
      segment: 'stateCode',
      actualValue: 'OR',
    });
    const unsupported = createUnsupportedMapping(
      'companyClassification',
      'XYZ',
      'Not in dictionary',
    );

    expect(error.severity).toBe('error');
    expect(error.code).toBe('INVALID_LENGTH');
    expect(warning.severity).toBe('warning');
    expect(warning.segment).toBe('stateCode');
    expect(unsupported).toEqual({
      segment: 'companyClassification',
      code: 'XYZ',
      reason: 'Not in dictionary',
    });
  });

  it('resolves and deduplicates source references cleanly', () => {
    const resolved = resolveSources(['mca-portal', 'mospi-nic', 'unknown-id']);
    expect(resolved).toHaveLength(2);
    expect(resolved.map((s) => s.id)).toEqual(['mca-portal', 'mospi-nic']);

    const deduped = deduplicateSources([...resolved, ...resolved]);
    expect(deduped).toHaveLength(2);
  });
});
