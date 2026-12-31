import { useCallback, useRef } from 'react';
import { Layers, Terminal } from 'lucide-react';
import { BulkChecker } from '../components/decoder/BulkChecker';
import { CinInput } from '../components/decoder/CinInput';
import { CinSegmentVisualizer } from '../components/decoder/CinSegmentVisualizer';
import { DecodedDetails } from '../components/decoder/DecodedDetails';
import { ErrorPanel } from '../components/decoder/ErrorPanel';
import { ResultOverview } from '../components/decoder/ResultOverview';
import { FeatureSection } from '../components/landing/FeatureSection';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { useCinValidation } from '../hooks/useCinValidation';

export function App() {
  const {
    input,
    result,
    hasSubmitted,
    isValidating,
    setInput,
    validate,
    clearInput,
    reset,
  } = useCinValidation();

  const decoderSectionRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const scrollToDecoder = useCallback(() => {
    decoderSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#071326] text-[#F8FAFC]">
      <Navbar onLaunchDecoder={scrollToDecoder} />

      <main className="flex-1">
        <Hero onExploreDecoder={scrollToDecoder} />

        {/* Workbench 01: Independent Single CIN Decoder */}
        <section
          id="decoder"
          ref={decoderSectionRef}
          className="border-b border-white/10 bg-[#071326] py-16 sm:py-20"
          aria-label="Single CIN Decoder Workbench"
        >
          <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#22D3EE]/30 bg-[#0A1930] px-2.5 py-1 text-xs font-semibold text-[#22D3EE]">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Workbench 01 · Single Entity</span>
                </div>
                <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
                  Single CIN Decoder
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Validate and decode an individual 21-character Indian
                  Corporate Identification Number across all six structural
                  segments.
                </p>
              </div>
              <span className="text-xs text-[#94A3B8]">
                Instant format &amp; classification intelligence · No live MCA lookup
              </span>
            </div>

            <CinInput
              value={input}
              isValidating={isValidating}
              hasResult={hasSubmitted}
              inputRef={inputRef}
              onChange={setInput}
              onSubmit={() => validate()}
              onClear={clearInput}
              onReset={reset}
              onLoadSample={(sample) => validate(sample)}
            />

            {!result ? (
              <div
                className="glass-panel rounded-2xl border border-dashed border-white/15 p-8 text-center"
                data-testid="empty-decoder-state"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#22D3EE]/25 bg-[#071326] text-[#22D3EE]">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#F8FAFC]">
                  Ready to decode an Indian CIN
                </h3>
                <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#94A3B8]">
                  Enter a 21-character Corporate Identification Number above or
                  load the example CIN to inspect its six structural segments,
                  classification confidence, and validation diagnostics.
                </p>
              </div>
            ) : (
              <div className="space-y-6" data-testid="decoder-results">
                <ResultOverview result={result} />
                <CinSegmentVisualizer result={result} />
                <DecodedDetails result={result} />
                <ErrorPanel result={result} />
              </div>
            )}
          </div>
        </section>

        {/* Workbench 02: Independent Bulk CIN + LLPIN Checker */}
        <BulkChecker />

        <FeatureSection />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}

export default App;
