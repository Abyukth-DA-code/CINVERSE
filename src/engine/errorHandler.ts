import dataSourcesJson from '../data/dataSources.json';
import type {
  CinSegmentKey,
  EngineIssue,
  SourceReference,
  UnsupportedMapping,
} from './types';

const sourceMap: Record<string, SourceReference> = dataSourcesJson.sources;

export function createError(
  code: string,
  message: string,
  options?: {
    segment?: CinSegmentKey;
    actualValue?: string;
    expected?: string;
  },
): EngineIssue {
  return {
    code,
    severity: 'error',
    segment: options?.segment,
    message,
    actualValue: options?.actualValue,
    expected: options?.expected,
  };
}

export function createWarning(
  code: string,
  message: string,
  options?: {
    segment?: CinSegmentKey;
    actualValue?: string;
    expected?: string;
  },
): EngineIssue {
  return {
    code,
    severity: 'warning',
    segment: options?.segment,
    message,
    actualValue: options?.actualValue,
    expected: options?.expected,
  };
}

export function createUnsupportedMapping(
  segment: CinSegmentKey,
  code: string,
  reason: string,
): UnsupportedMapping {
  return { segment, code, reason };
}

export function resolveSources(sourceIds: readonly string[]): SourceReference[] {
  const resolved: SourceReference[] = [];
  for (const id of sourceIds) {
    const entry = sourceMap[id];
    if (entry) {
      resolved.push(entry);
    }
  }
  return resolved;
}

export function deduplicateSources(
  sources: readonly SourceReference[],
): SourceReference[] {
  const seen = new Set<string>();
  const unique: SourceReference[] = [];
  for (const source of sources) {
    if (!seen.has(source.id)) {
      seen.add(source.id);
      unique.push(source);
    }
  }
  return unique;
}
