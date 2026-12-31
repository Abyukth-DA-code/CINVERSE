import { memo } from 'react';
import { AlertCircle, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { CinDecodeResult } from '../../engine/types';

export interface ErrorPanelProps {
  result: CinDecodeResult;
}

export const ErrorPanel = memo(function ErrorPanel({ result }: ErrorPanelProps) {
  const hasErrors = result.errors.length > 0;
  const hasWarnings = result.warnings.length > 0;
  const hasUnsupported = result.unsupportedMappings.length > 0;

  return (
    <section
      className="space-y-4 rounded-xl border border-white/10 bg-[#0A1930]/80 p-5 sm:p-6"
      aria-label="Validation diagnostics and disclaimer"
      data-testid="error-panel"
    >
      {hasErrors && (
        <div className="space-y-2.5" role="alert">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F43F5E]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Validation Errors ({result.errors.length})</span>
          </h3>
          <ul className="space-y-2">
            {result.errors.map((err, idx) => (
              <li
                key={`${err.code}-${err.segment ?? idx}`}
                className="min-w-0 break-words rounded-lg border border-[#F43F5E]/25 bg-[#F43F5E]/10 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-[#F43F5E]">
                    {err.code}
                  </span>
                  {err.segment && (
                    <span className="rounded bg-[#071326]/80 px-2 py-0.5 font-mono text-[11px] text-[#F8FAFC]">
                      Segment: {err.segment}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed text-[#F8FAFC]/90">
                  {err.message}
                </p>
                {err.expected && (
                  <p className="mt-1 text-[#94A3B8]">
                    Expected:{' '}
                    <span className="font-mono text-[#F8FAFC]/90">
                      {err.expected}
                    </span>
                    {err.actualValue !== undefined && (
                      <>
                        {' · '}Received:{' '}
                        <span className="font-mono text-[#F43F5E]">
                          {err.actualValue || '(empty)'}
                        </span>
                      </>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasWarnings && (
        <div className="space-y-2.5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>Warnings &amp; Dataset Notes ({result.warnings.length})</span>
          </h3>
          <ul className="space-y-2">
            {result.warnings.map((warn, idx) => (
              <li
                key={`${warn.code}-${warn.segment ?? idx}`}
                className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-amber-300">
                    {warn.code}
                  </span>
                  {warn.segment && (
                    <span className="rounded bg-[#071326]/80 px-2 py-0.5 font-mono text-[11px] text-[#F8FAFC]">
                      Segment: {warn.segment}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 leading-relaxed text-[#F8FAFC]/90">
                  {warn.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasUnsupported && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
            Unsupported / Unverified Mappings
          </h3>
          <ul className="space-y-1.5">
            {result.unsupportedMappings.map((item) => (
              <li
                key={`${item.segment}-${item.code}`}
                className="rounded-lg border border-white/10 bg-[#071326]/80 px-3 py-2 text-xs text-[#94A3B8]"
              >
                <span className="font-mono font-semibold text-[#F8FAFC]">
                  {item.code}
                </span>{' '}
                ({item.segment}): {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Mandatory MCA Verification Disclaimer */}
      <div
        className="flex items-start gap-2.5 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 p-3.5 text-xs text-[#F8FAFC]/90"
        role="note"
      >
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Format validation does not confirm MCA registration or active company
          status. Live entity verification requires querying the official Ministry
          of Corporate Affairs (MCA) Master Data portal.
        </p>
      </div>
    </section>
  );
});
