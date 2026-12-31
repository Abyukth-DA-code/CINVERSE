import { memo } from 'react';
import type { CinDecodeResult, DecodedSegment, MappingConfidence } from '../../engine/types';

export interface CinSegmentVisualizerProps {
  result: CinDecodeResult;
}

interface SegmentDisplayConfig {
  title: string;
  positions: string;
  segment: DecodedSegment<unknown>;
}

function getConfidenceStyle(confidence: MappingConfidence): {
  badge: string;
  border: string;
  label: string;
} {
  switch (confidence) {
    case 'verified':
    case 'current':
      return {
        badge: 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]',
        border: 'border-[#10B981]/25 hover:border-[#10B981]/50',
        label: confidence === 'current' ? 'Current' : 'Verified',
      };
    case 'structurally_valid':
      return {
        badge: 'border-blue-400/30 bg-blue-400/10 text-blue-300',
        border: 'border-blue-400/25 hover:border-blue-400/50',
        label: 'Structurally Valid',
      };
    case 'historical':
      return {
        badge: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
        border: 'border-amber-400/30 hover:border-amber-400/50',
        label: 'Historical',
      };
    case 'uncertain':
      return {
        badge: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
        border: 'border-amber-400/30 hover:border-amber-400/50',
        label: 'Uncertain',
      };
    case 'unrecognized_in_dataset':
      return {
        badge: 'border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]',
        border: 'border-[#22D3EE]/25 hover:border-[#22D3EE]/45',
        label: 'Not in dataset',
      };
    case 'unsupported':
      return {
        badge: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
        border: 'border-amber-400/30',
        label: 'Unsupported',
      };
    case 'invalid':
      return {
        badge: 'border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E]',
        border: 'border-[#F43F5E]/40',
        label: 'Invalid',
      };
  }
}

export const CinSegmentVisualizer = memo(function CinSegmentVisualizer({
  result,
}: CinSegmentVisualizerProps) {
  if (!result.segments) {
    return null;
  }

  const { segments } = result;
  const items: SegmentDisplayConfig[] = [
    {
      title: 'Listing Status',
      positions: 'Pos 1',
      segment: segments.listingStatus,
    },
    {
      title: 'Industry Code',
      positions: 'Pos 2–6',
      segment: segments.industryCode,
    },
    {
      title: 'State Code',
      positions: 'Pos 7–8',
      segment: segments.stateCode,
    },
    {
      title: 'Incorporation Year',
      positions: 'Pos 9–12',
      segment: segments.incorporationYear,
    },
    {
      title: 'Company Classification',
      positions: 'Pos 13–15',
      segment: segments.companyClassification,
    },
    {
      title: 'ROC Registration No.',
      positions: 'Pos 16–21',
      segment: segments.rocNumber,
    },
  ];

  return (
    <section
      className="space-y-3"
      aria-label="Six-segment CIN visual breakdown"
      data-testid="cin-segment-visualizer"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide text-[#F8FAFC] uppercase">
          Six-Segment Breakdown
        </h3>
        <span className="text-xs text-[#94A3B8]">21-character positional map</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {items.map(({ title, positions, segment }) => {
          const style = getConfidenceStyle(segment.confidence);
          return (
            <div
              key={segment.segment}
              className={`card-3d flex flex-col justify-between rounded-xl border ${style.border} p-4`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#94A3B8]">
                    {positions}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${style.badge}`}
                  >
                    {style.label}
                  </span>
                </div>

                <p className="mt-2.5 font-mono text-2xl font-semibold tracking-wider text-[#F8FAFC]">
                  {segment.code}
                </p>

                <p className="mt-1 text-xs font-medium text-[#22D3EE]">
                  {title}
                </p>
              </div>

              <p className="mt-3 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#94A3B8]">
                {segment.label ??
                  (segment.confidence === 'unrecognized_in_dataset'
                    ? 'Structurally valid; NIC code not in bundled dataset.'
                    : segment.confidence === 'invalid'
                      ? 'Segment structure or value is invalid.'
                      : 'No verified mapping available.')}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
});
