import type { FormEvent, RefObject } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { DecodeButton } from './DecodeButton';

export const SAMPLE_CIN = 'L17110MH1973PLC019786';

export interface CinInputProps {
  value: string;
  isValidating: boolean;
  hasResult: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onReset: () => void;
  onLoadSample: (sample: string) => void;
}

export function CinInput({
  value,
  isValidating,
  hasResult,
  inputRef,
  onChange,
  onSubmit,
  onClear,
  onReset,
  onLoadSample,
}: CinInputProps) {
  const trimmedLength = value.trim().length;
  const isExactLength = trimmedLength === 21;
  const isOverLength = trimmedLength > 21;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-2xl border border-white/10 p-5 sm:p-6"
      aria-label="CIN decoder form"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor="cin-input-field"
          className="text-sm font-medium text-[#F8FAFC]"
        >
          Corporate Identification Number (CIN)
        </label>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => onLoadSample(SAMPLE_CIN)}
            aria-label={`Load example CIN ${SAMPLE_CIN} for format demonstration only`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-1 text-xs font-medium text-[#22D3EE] transition-colors hover:bg-[#22D3EE]/20"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Example format: {SAMPLE_CIN}</span>
          </button>

          <span
            data-testid="cin-char-counter"
            aria-live="polite"
            className={`font-mono text-xs font-medium ${
              isOverLength
                ? 'text-[#F43F5E]'
                : isExactLength
                  ? 'text-[#10B981]'
                  : 'text-[#94A3B8]'
            }`}
          >
            {trimmedLength}/21
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            id="cin-input-field"
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. L17110MH1973PLC019786"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-describedby="cin-input-guidance"
            className="w-full rounded-lg border border-white/15 bg-[#071326] px-4 py-3 pr-10 font-mono text-base tracking-wider text-[#F8FAFC] uppercase placeholder:normal-case placeholder:tracking-normal placeholder:text-[#94A3B8]/60 focus:border-[#22D3EE] focus:outline-none sm:text-lg"
          />

          {value.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear CIN input"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <DecodeButton isValidating={isValidating} />

          {(value.length > 0 || hasResult) && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset decoder"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#071326] px-4 py-3 text-sm font-medium text-[#94A3B8] transition-colors hover:border-white/25 hover:text-[#F8FAFC]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <p
        id="cin-input-guidance"
        className="mt-3 text-xs leading-relaxed text-[#94A3B8]"
      >
        Format:{' '}
        <span className="font-mono text-[#F8FAFC]/90">
          [L/U][5-digit NIC][2-letter State][4-digit Year][3-letter Type][6-digit ROC]
        </span>
        . Leading/trailing spaces and lowercase letters are normalized automatically on decode.
      </p>
    </form>
  );
}
