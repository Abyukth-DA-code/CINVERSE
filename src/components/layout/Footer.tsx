import { memo } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';

export const Footer = memo(function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#071326]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md space-y-2.5">
            <div className="flex items-center gap-2 text-[#F8FAFC]">
              <ShieldCheck className="h-5 w-5 text-[#22D3EE]" aria-hidden="true" />
              <span className="text-base font-semibold tracking-tight">
                CINVERSE
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Corporate Identity Intelligence Platform for structural validation
              and transparent decoding of Indian Corporate Identification Numbers
              (CIN) and LLPINs.
            </p>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Format validation does not confirm MCA registration or active
              company/LLP status.
            </p>
          </div>

          <div className="flex flex-wrap gap-10 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-[#F8FAFC]">Platform</p>
              <ul className="space-y-1.5 text-[#94A3B8]">
                <li>
                  <a href="#decoder" className="hover:text-[#22D3EE]">
                    Single CIN Decoder
                  </a>
                </li>
                <li>
                  <a href="#bulk-checker" className="hover:text-[#22D3EE]">
                    Bulk CIN + LLPIN Checker
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#22D3EE]">
                    Capabilities
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#22D3EE]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#documentation" className="hover:text-[#22D3EE]">
                    Trust &amp; Scope
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#F8FAFC]">Authoritative Portals</p>
              <ul className="space-y-1.5 text-[#94A3B8]">
                <li>
                  <a
                    href="https://www.mca.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#22D3EE]"
                  >
                    <span>Ministry of Corporate Affairs (MCA)</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.mospi.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#22D3EE]"
                  >
                    <span>MoSPI (NIC Standards)</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-xs text-[#94A3B8]">
          <span>CINVERSE · Indian CIN &amp; LLPIN Intelligence Platform</span>
        </div>
      </div>
    </footer>
  );
});
