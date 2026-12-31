import { memo } from 'react';
import { ArrowRight, Layers, ShieldCheck } from 'lucide-react';

export interface HeroProps {
  onExploreDecoder: () => void;
}

const ANATOMY_SEGMENTS = [
  {
    code: 'L',
    pos: 'Pos 1',
    title: 'Listing Status',
    detail: 'Listed (L) or Unlisted (U) on a recognized stock exchange',
  },
  {
    code: '17110',
    pos: 'Pos 2–6',
    title: 'Industry Code',
    detail: '5-digit National Industrial Classification (NIC) activity code',
  },
  {
    code: 'MH',
    pos: 'Pos 7–8',
    title: 'State Code',
    detail: '2-letter Indian State or UT ROC jurisdiction code',
  },
  {
    code: '1973',
    pos: 'Pos 9–12',
    title: 'Incorporation Year',
    detail: '4-digit calendar year of company incorporation',
  },
  {
    code: 'PLC',
    pos: 'Pos 13–15',
    title: 'Company Type',
    detail: '3-letter legal classification (PLC, PTC, OPC, GOI, etc.)',
  },
  {
    code: '019786',
    pos: 'Pos 16–21',
    title: 'ROC Serial No.',
    detail: '6-digit sequential registration number issued by ROC',
  },
];

export const Hero = memo(function Hero({ onExploreDecoder }: HeroProps) {
  return (
    <section
      id="platform"
      className="relative overflow-hidden border-b border-white/10 bg-[#071326] py-16 sm:py-24"
    >
      {/* Background Lighting Effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-[#2563EB]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 right-8 h-56 w-56 rounded-full bg-[#22D3EE]/12 blur-[90px]"
      />

      {/* Subtle Floating Geometric Elements */}
      <div
        aria-hidden="true"
        className="float-geometric pointer-events-none absolute top-14 right-10 hidden h-28 w-28 rotate-12 rounded-2xl border border-[#22D3EE]/15 bg-[#0A1930]/30 lg:block"
      />
      <div
        aria-hidden="true"
        className="float-geometric pointer-events-none absolute bottom-16 left-10 hidden h-20 w-20 -rotate-12 rounded-xl border border-[#2563EB]/20 bg-[#0A1930]/25 lg:block"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/30 bg-[#0A1930]/90 px-3.5 py-1.5 text-xs font-medium text-[#22D3EE] shadow-[0_0_20px_rgba(34,211,238,0.12)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CINVERSE · Corporate Identity Intelligence</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
            Decode Corporate Identities with Precision.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
            Built for Chartered Accountants, legal counsel, business owners, and
            corporate compliance teams—validate and decode Indian CINs and
            LLPINs with transparent classification intelligence.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={onExploreDecoder}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-[#F8FAFC] shadow-[0_10px_25px_-8px_rgba(37,99,235,0.65)] transition-colors hover:bg-blue-500"
            >
              <span>Explore CIN Decoder</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0A1930]/80 px-5 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:border-[#22D3EE]/40 hover:text-[#22D3EE]"
            >
              How It Works
            </a>
          </div>
        </div>

        {/* 3D-Inspired CIN Anatomy Visualization */}
        <div className="hero-perspective mt-12">
          <div className="glass-panel cin-stage-3d rounded-2xl border border-white/15 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wider text-[#F8FAFC] uppercase">
                  21-Character CIN Anatomy
                </span>
              </div>
              <span className="rounded-md border border-[#22D3EE]/25 bg-[#071326] px-3 py-1 font-mono text-xs font-medium text-[#22D3EE]">
                L | 17110 | MH | 1973 | PLC | 019786
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {ANATOMY_SEGMENTS.map((seg) => (
                <div
                  key={seg.title}
                  className="card-3d rounded-xl border border-white/10 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-[#22D3EE]">
                      {seg.pos}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xl font-semibold tracking-wider text-[#F8FAFC]">
                    {seg.code}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#F8FAFC]">
                    {seg.title}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#94A3B8]">
                    {seg.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
