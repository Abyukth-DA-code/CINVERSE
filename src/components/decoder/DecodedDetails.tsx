import { memo } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import type { CinDecodeResult, DecodedSegment } from '../../engine/types';

export interface DecodedDetailsProps {
  result: CinDecodeResult;
}

const SEGMENT_TITLES: Record<string, string> = {
  listingStatus: 'Listing Status (Position 1)',
  industryCode: 'Industry / NIC Code (Positions 2–6)',
  stateCode: 'State / Jurisdiction (Positions 7–8)',
  incorporationYear: 'Incorporation Year (Positions 9–12)',
  companyClassification: 'Company Classification (Positions 13–15)',
  rocNumber: 'ROC Registration Number (Positions 16–21)',
};

export const DecodedDetails = memo(function DecodedDetails({
  result,
}: DecodedDetailsProps) {
  if (!result.segments) {
    return null;
  }

  const orderedSegments: DecodedSegment<unknown>[] = [
    result.segments.listingStatus,
    result.segments.industryCode,
    result.segments.stateCode,
    result.segments.incorporationYear,
    result.segments.companyClassification,
    result.segments.rocNumber,
  ];

  return (
    <section
      className="rounded-xl border border-white/10 bg-[#0A1930]/75 p-5 sm:p-6"
      aria-label="Detailed segment intelligence"
    >
      <div className="mb-4 flex items-center gap-2">
        <FileText className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
        <h3 className="text-sm font-semibold tracking-wide text-[#F8FAFC] uppercase">
          Decoded Segment Intelligence
        </h3>
      </div>

      <div className="divide-y divide-white/10">
        {orderedSegments.map((seg) => (
          <div
            key={seg.segment}
            className="grid gap-2 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-start sm:gap-4"
          >
            <div className="sm:col-span-4">
              <p className="text-xs font-medium text-[#94A3B8]">
                {SEGMENT_TITLES[seg.segment] ?? seg.segment}
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[#F8FAFC]">
                {seg.code}
              </p>
            </div>

            <div className="sm:col-span-8">
              <p className="text-sm font-medium text-[#F8FAFC]">
                {seg.label ?? 'No verified description in bundled dataset'}
              </p>
              {seg.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
                  {seg.description}
                </p>
              )}
              {seg.note && (
                <p className="mt-1 text-xs leading-relaxed text-amber-300/90">
                  {seg.note}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {result.sources.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-xs font-medium text-[#94A3B8]">
            Classification Sources Referenced
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {result.sources.map((source) => (
              <a
                key={source.id}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#071326] px-2.5 py-1 text-xs text-[#94A3B8] transition-colors hover:border-[#22D3EE]/40 hover:text-[#22D3EE]"
              >
                <span>{source.name}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
});
