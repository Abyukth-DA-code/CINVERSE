import { memo } from 'react';
import { ShieldAlert } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Enter identifier',
    description:
      'Enter a single 21-character CIN or paste a multiline batch of CINs and LLPINs. Outer whitespace and lowercase letters are normalized automatically.',
  },
  {
    step: '02',
    title: 'Validate structure',
    description:
      'Dedicated CIN and LLPIN parsers verify length, character sets, delimiter rules, and positional segment shapes independently.',
  },
  {
    step: '03',
    title: 'Decode segments',
    description:
      'CIN segments are matched against source-backed listing, state/ROC, and classification dictionaries while LLPINs are identified as LLP entities.',
  },
  {
    step: '04',
    title: 'Review results',
    description:
      'Inspect confidence badges, batch summary metrics, historical jurisdiction notes, and exact validation diagnostics.',
  },
];

const TRANSPARENCY_POINTS = [
  'Format validation is not MCA registration verification or proof of active status.',
  'Live MCA Master Data verification is unavailable in this client-side platform.',
  'Unknown 5-digit NIC industry descriptions are never fabricated.',
  'LLPIN (AAA-1234) is a sequential LLP identifier and does not encode CIN-specific state, year, or listing metadata.',
];

export const HowItWorks = memo(function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-white/10 bg-[#050E1E] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-6">
        <div>
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
              Workflow
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
              How CINVERSE validates corporate identifiers
            </h2>
          </div>

          <div className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, index) => (
              <div
                key={item.step}
                className="card-3d relative rounded-xl border border-white/10 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex rounded-md border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#22D3EE]">
                    STEP {item.step}
                  </span>
                  {index < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden h-px w-6 bg-gradient-to-r from-[#22D3EE]/50 to-transparent lg:block"
                    />
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#F8FAFC]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust and Transparency */}
        <div
          id="documentation"
          className="glass-panel rounded-2xl border border-[#2563EB]/35 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-[#F8FAFC]">
                Trust &amp; Transparency — Validation Scope &amp; Boundaries
              </h3>
              <ul className="grid gap-2.5 text-sm text-[#94A3B8] sm:grid-cols-2">
                {TRANSPARENCY_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D3EE]"
                    />
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
