import { memo, type FormEvent } from 'react';
import {
  CheckCircle2,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  EXAMPLE_MIXED_BATCH,
  useBulkChecker,
} from '../../hooks/useBulkChecker';

export const BulkChecker = memo(function BulkChecker() {
  const { input, result, hasSubmitted, setInput, validateAll, reset } =
    useBulkChecker();

  const nonEmptyLineCount = input
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0).length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    validateAll();
  };

  return (
    <section
      id="bulk-checker"
      className="border-b border-white/10 bg-[#050E1E] py-16 sm:py-20"
      aria-label="Bulk CIN and LLPIN checker"
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[#2563EB]/40 bg-[#0A1930] px-2.5 py-1 text-xs font-semibold text-blue-300">
              <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Workbench 02 · Batch Processing</span>
            </div>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Bulk CIN + LLPIN Checker
            </h2>
            <p className="mt-1 text-sm text-[#94A3B8]">
              Paste multiple 21-character CINs and 8-character LLPINs (one per
              line) to validate and decode them in a unified batch.
            </p>
          </div>
          <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
            {nonEmptyLineCount} non-empty{' '}
            {nonEmptyLineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6"
          aria-label="Bulk identifier checker form"
        >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="bulk-cin-llpin-input"
            className="text-sm font-medium text-[#F8FAFC]"
          >
            Identifiers (one CIN or LLPIN per line)
          </label>

          <button
            type="button"
            onClick={() => validateAll(EXAMPLE_MIXED_BATCH)}
            aria-label="Load example mixed CIN and LLPIN batch for format demonstration only"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-1 text-xs font-medium text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/20"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Example mixed batch</span>
          </button>
        </div>

        <textarea
          id="bulk-cin-llpin-input"
          rows={6}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            'L17110MH1973PLC019786\nAAB-1234\nu72900ka2015opc081234\naas-2513'
          }
          spellCheck={false}
          aria-describedby="bulk-input-guidance"
          className="mt-3 w-full rounded-lg border border-white/15 bg-[#071326] px-4 py-3 font-mono text-sm leading-relaxed text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:border-[#22D3EE] focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p id="bulk-input-guidance" className="text-xs text-[#94A3B8]">
            CIN: 21 characters · LLPIN: <span className="font-mono">AAA-1234</span>{' '}
            (8 characters). Blank lines are ignored; outer spaces and lowercase
            letters are normalized.
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-blue-500"
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              <span>Validate All</span>
            </button>

            {(input.length > 0 || hasSubmitted) && (
              <button
                type="button"
                onClick={reset}
                aria-label="Reset bulk checker"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#071326] px-4 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:border-white/25 hover:text-[#F8FAFC]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear / Reset</span>
              </button>
            )}
          </div>
        </div>
      </form>

      {result && (
        <div
          className="space-y-5"
          aria-live="polite"
          data-testid="bulk-results-section"
        >
          {/* Batch Summary Statistics */}
          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-5"
            data-testid="bulk-summary-stats"
          >
            <div className="rounded-lg border border-white/10 bg-[#0A1930]/70 px-4 py-3">
              <p className="text-xs text-[#94A3B8]">Total Processed</p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#F8FAFC] tabular-nums">
                {result.summary.totalProcessed}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0A1930]/70 px-4 py-3">
              <p className="text-xs text-[#94A3B8]">CIN Count</p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#22D3EE] tabular-nums">
                {result.summary.cinCount}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0A1930]/70 px-4 py-3">
              <p className="text-xs text-[#94A3B8]">LLPIN Count</p>
              <p className="mt-1 font-mono text-lg font-semibold text-blue-300 tabular-nums">
                {result.summary.llpinCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 px-4 py-3">
              <p className="text-xs text-[#10B981]">Valid Format</p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#10B981] tabular-nums">
                {result.summary.validFormatCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#F43F5E]/25 bg-[#F43F5E]/10 px-4 py-3">
              <p className="text-xs text-[#F43F5E]">Invalid Format</p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#F43F5E] tabular-nums">
                {result.summary.invalidFormatCount}
              </p>
            </div>
          </div>

          {result.truncated && (
            <div
              className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-200"
              role="status"
            >
              Batch limit notice: Processed the first {result.maxBatchLimit} of{' '}
              {result.totalNonEmptyLines} non-empty identifiers to keep the
              interface responsive. Split larger lists into batches of{' '}
              {result.maxBatchLimit}.
            </div>
          )}

          {result.rows.length === 0 ? (
            <div
              className="rounded-xl border border-white/10 bg-[#0A1930]/60 p-6 text-center text-sm text-[#94A3B8]"
              role="status"
            >
              No non-empty identifiers were found in the submitted input. Enter at
              least one 21-character CIN or 8-character LLPIN (AAA-1234).
            </div>
          ) : (
            <>
              {/* Desktop Unified Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-white/10 bg-[#0A1930]/80 lg:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#071326]/70 text-[#94A3B8]">
                      <th className="px-3 py-3 font-medium">Original Input</th>
                      <th className="px-3 py-3 font-medium">Type</th>
                      <th className="px-3 py-3 font-medium">Normalized</th>
                      <th className="px-3 py-3 font-medium">Format Validity</th>
                      <th className="px-3 py-3 font-medium">
                        Validation Diagnostic
                      </th>
                      <th className="px-3 py-3 font-medium">Listing</th>
                      <th className="px-3 py-3 font-medium">State</th>
                      <th className="px-3 py-3 font-medium">Year</th>
                      <th className="px-3 py-3 font-medium">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {result.rows.map((row) => (
                      <tr
                        key={`${row.lineNumber}-${row.normalizedIdentifier}`}
                        className="align-top hover:bg-white/[0.02]"
                      >
                        <td className="max-w-[14rem] px-3 py-3 font-mono text-[#F8FAFC]">
                          <div className="break-all">
                            {row.originalInput.trim()}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                            <span>Line {row.lineNumber}</span>
                            {row.isDuplicate && (
                              <span className="rounded border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] text-amber-300">
                                Duplicate
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="inline-flex rounded border border-white/15 bg-[#071326] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#22D3EE]">
                            {row.identifierType}
                          </span>
                          {row.identifierType === 'LLPIN' && (
                            <p className="mt-1 text-[11px] text-[#94A3B8]">
                              Entity: LLP
                            </p>
                          )}
                        </td>
                        <td className="max-w-[14rem] px-3 py-3 font-mono text-[#F8FAFC] break-all">
                          {row.normalizedIdentifier}
                        </td>
                        <td className="px-3 py-3">
                          {row.isValidFormat ? (
                            <span className="inline-flex items-center gap-1 rounded border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 text-[11px] font-semibold text-[#10B981]">
                              <CheckCircle2
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>
                                {row.validationStatus === 'PARTIALLY_DECODABLE'
                                  ? 'Valid (Partial)'
                                  : 'Valid'}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded border border-[#F43F5E]/30 bg-[#F43F5E]/10 px-2 py-0.5 text-[11px] font-semibold text-[#F43F5E]">
                              <XCircle
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Invalid</span>
                            </span>
                          )}
                        </td>
                        <td className="max-w-xs px-3 py-3 leading-relaxed text-[#94A3B8] break-words">
                          {row.diagnosticSummary}
                        </td>
                        <td className="px-3 py-3 text-[#F8FAFC]/90">
                          {row.listingStatus}
                        </td>
                        <td className="px-3 py-3 text-[#F8FAFC]/90">
                          {row.state}
                        </td>
                        <td className="px-3 py-3 font-mono text-[#F8FAFC]/90">
                          {row.incorporationYear}
                        </td>
                        <td className="px-3 py-3 text-[#F8FAFC]/90">
                          {row.companyClassification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile & Tablet Cards */}
              <div className="space-y-3 lg:hidden">
                {result.rows.map((row) => (
                  <article
                    key={`mobile-${row.lineNumber}-${row.normalizedIdentifier}`}
                    className="min-w-0 break-words rounded-xl border border-white/10 bg-[#0A1930]/80 p-4 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded border border-white/15 bg-[#071326] px-2 py-0.5 font-mono font-semibold text-[#22D3EE]">
                          {row.identifierType}
                        </span>
                        <span className="text-[#94A3B8]">
                          Line {row.lineNumber}
                        </span>
                        {row.isDuplicate && (
                          <span className="rounded border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[11px] text-amber-300">
                            Duplicate
                          </span>
                        )}
                      </div>

                      <span
                        className={`rounded border px-2 py-0.5 font-semibold ${
                          row.isValidFormat
                            ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]'
                            : 'border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E]'
                        }`}
                      >
                        {row.isValidFormat ? 'Format Valid' : 'Invalid'}
                      </span>
                    </div>

                    <p className="mt-2 font-mono text-sm font-semibold text-[#F8FAFC] break-all">
                      {row.normalizedIdentifier}
                    </p>
                    <p className="mt-1 leading-relaxed text-[#94A3B8]">
                      {row.diagnosticSummary}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
                      <div>
                        <span className="text-[#94A3B8]">Listing:</span>{' '}
                        <span className="text-[#F8FAFC]">
                          {row.listingStatus}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#94A3B8]">State:</span>{' '}
                        <span className="text-[#F8FAFC]">{row.state}</span>
                      </div>
                      <div>
                        <span className="text-[#94A3B8]">Year:</span>{' '}
                        <span className="text-[#F8FAFC]">
                          {row.incorporationYear}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#94A3B8]">Type:</span>{' '}
                        <span className="text-[#F8FAFC]">
                          {row.companyClassification}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <div
            className="flex items-start gap-2.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 p-3.5 text-xs text-[#F8FAFC]/90"
            role="note"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              Format validation does not confirm MCA registration or active
              company/LLP status. Live verification requires querying the
              official Ministry of Corporate Affairs (MCA) Master Data portal.
            </p>
          </div>
        </div>
      )}
      </div>
    </section>
  );
});
