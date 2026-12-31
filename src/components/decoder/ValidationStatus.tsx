import {
  AlertTriangle,
  CheckCircle2,
  Info,
  XCircle,
} from 'lucide-react';
import type { CinDecodeResult, ValidationStatus as StatusType } from '../../engine/types';

export interface ValidationStatusProps {
  result: CinDecodeResult;
}

const STATUS_META: Record<
  StatusType,
  {
    label: string;
    description: string;
    badgeClass: string;
    borderClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  FORMAT_VALID: {
    label: 'Format Valid',
    description:
      'All 21 characters and dictionary mappings match verified structural specifications.',
    badgeClass: 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]',
    borderClass: 'border-[#10B981]/30',
    Icon: CheckCircle2,
  },
  PARTIALLY_DECODABLE: {
    label: 'Partially Decodable',
    description:
      'CIN structure is valid and supported segments are decoded, though one or more segments lack full dataset coverage.',
    badgeClass: 'border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]',
    borderClass: 'border-[#22D3EE]/30',
    Icon: Info,
  },
  UNSUPPORTED_MAPPING: {
    label: 'Unsupported Mapping',
    description:
      'CIN matches the 21-character structural format, but contains a state or classification code outside verified dictionaries.',
    badgeClass: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    borderClass: 'border-amber-400/30',
    Icon: AlertTriangle,
  },
  INVALID_STRUCTURE: {
    label: 'Invalid Structure',
    description:
      'Input does not satisfy the 21-character Indian CIN structural specification.',
    badgeClass: 'border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E]',
    borderClass: 'border-[#F43F5E]/30',
    Icon: XCircle,
  },
};

export function ValidationStatus({ result }: ValidationStatusProps) {
  const meta = STATUS_META[result.validationStatus];
  const { Icon } = meta;
  const wasNormalized =
    result.originalInput !== result.normalizedCin &&
    result.normalizedCin.length > 0;

  return (
    <div
      className={`rounded-xl border ${meta.borderClass} bg-[#0A1930]/80 p-5`}
      data-testid="validation-status-banner"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${meta.badgeClass}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
              <span className="text-xs text-[#94A3B8]">
                Structural Validity:{' '}
                <strong
                  className={
                    result.isStructurallyValid
                      ? 'text-[#10B981]'
                      : 'text-[#F43F5E]'
                  }
                >
                  {result.isStructurallyValid ? 'Valid' : 'Invalid'}
                </strong>
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#94A3B8]">{meta.description}</p>
          </div>
        </div>

        <div className="min-w-0 max-w-full text-left sm:text-right">
          {result.normalizedCin && (
            <div>
              <span className="text-xs text-[#94A3B8]">Normalized CIN</span>
              <p className="font-mono text-sm font-semibold tracking-wider text-[#F8FAFC] break-all">
                {result.normalizedCin}
              </p>
            </div>
          )}
          {wasNormalized && (
            <p className="mt-0.5 text-xs text-[#94A3B8] break-all">
              Normalized from{' '}
              <span className="font-mono text-[#F8FAFC]/80">
                &ldquo;{result.originalInput}&rdquo;
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
