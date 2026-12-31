import { ArrowRight, Loader2 } from 'lucide-react';

export interface DecodeButtonProps {
  isValidating?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function DecodeButton({
  isValidating = false,
  disabled = false,
  onClick,
}: DecodeButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || isValidating}
      aria-busy={isValidating}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isValidating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Decoding...</span>
        </>
      ) : (
        <>
          <span>Decode CIN</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </>
      )}
    </button>
  );
}
