import { memo } from 'react';
import {
  AlertCircle,
  Building2,
  CheckSquare,
  FileBadge2,
  Layers,
  ListChecks,
} from 'lucide-react';

const FEATURES = [
  {
    title: 'CIN Structural Validation',
    description:
      'Enforces exact 21-character length, ASCII alphanumeric rules, segment character classes, and incorporation year bounds without conflating syntax errors with unknown mappings.',
    Icon: CheckSquare,
  },
  {
    title: 'Six-Segment Decoding',
    description:
      'Breaks down listing status, 5-digit NIC industry code, state or UT code, incorporation year, company classification, and 6-digit ROC serial number independently.',
    Icon: Layers,
  },
  {
    title: 'LLPIN Validation',
    description:
      'Validates the 8-character LLPIN structural format (AAA-1234) only. Unlike a CIN, an LLPIN does not encode state, incorporation year, listing status, or company classification.',
    Icon: FileBadge2,
  },
  {
    title: 'Bulk Identifier Processing',
    description:
      'Processes multiline batches containing both CINs and LLPINs, detects identifier types automatically, flags duplicates, and summarizes batch validity.',
    Icon: ListChecks,
  },
  {
    title: 'Company Classification',
    description:
      'Distinguishes recognized company classification codes (PLC, PTC, OPC, GOI, SGC, NPL, ULL, FTC) and historical jurisdiction codes from unverified or uncertain aliases.',
    Icon: Building2,
  },
  {
    title: 'Transparent Error Reporting',
    description:
      'Surfaces field-level error codes, expected formats, dataset limitations, and clear separation between format validity and live MCA registry verification.',
    Icon: AlertCircle,
  },
];

export const FeatureSection = memo(function FeatureSection() {
  return (
    <section
      id="features"
      className="border-b border-white/10 bg-[#071326] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
            Capabilities
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
            Built for transparent corporate identity analysis
          </h2>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Every validation and decode step is deterministic, source-referenced,
            and honest about dataset coverage.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="card-3d rounded-xl border border-white/10 p-6"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-[#22D3EE]/25 bg-[#2563EB]/15 text-[#22D3EE]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
});
