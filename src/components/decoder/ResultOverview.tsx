import { memo } from 'react';
import type { CinDecodeResult, DecodedSegment } from '../../engine/types';
import { ValidationStatus } from './ValidationStatus';

export interface ResultOverviewProps {
  result: CinDecodeResult;
}

function formatSegmentValue(segment: DecodedSegment<unknown>): string {
  if (segment.label) {
    return `${segment.code} — ${segment.label}`;
  }
  if (segment.confidence === 'unrecognized_in_dataset') {
    return `${segment.code} — Unrecognized in dataset`;
  }
  if (segment.confidence === 'uncertain') {
    return `${segment.code} — Uncertain mapping`;
  }
  if (segment.confidence === 'unsupported') {
    return `${segment.code} — Unsupported mapping`;
  }
  return `${segment.code} — Invalid`;
}

export const ResultOverview = memo(function ResultOverview({
  result,
}: ResultOverviewProps) {
  const { segments } = result;

  const summaryItems = segments
    ? [
        {
          label: 'Listing Status',
          value: formatSegmentValue(segments.listingStatus),
        },
        {
          label: 'State / Jurisdiction',
          value: formatSegmentValue(segments.stateCode),
        },
        {
          label: 'Incorporation Year',
          value: segments.incorporationYear.label ?? `${segments.incorporationYear.code} — Invalid`,
        },
        {
          label: 'Company Classification',
          value: formatSegmentValue(segments.companyClassification),
        },
        {
          label: 'Industry Code (NIC)',
          value: formatSegmentValue(segments.industryCode),
        },
        {
          label: 'ROC Registration No.',
          value: segments.rocNumber.isStructurallyValid
            ? segments.rocNumber.code
            : `${segments.rocNumber.code} — Invalid`,
        },
      ]
    : [];

  return (
    <section className="space-y-4" aria-label="Validation and decode overview">
      <ValidationStatus result={result} />

      {segments && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="min-w-0 break-words rounded-lg border border-white/10 bg-[#0A1930]/60 px-4 py-3"
            >
              <p className="text-xs font-medium text-[#94A3B8]">{item.label}</p>
              <p className="mt-1 font-mono text-sm font-medium text-[#F8FAFC]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
});
