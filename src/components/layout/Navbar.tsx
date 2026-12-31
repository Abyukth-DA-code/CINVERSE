import { useEffect, useState } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';

export interface NavbarProps {
  onLaunchDecoder: () => void;
}

const NAV_LINKS = [
  { label: 'Platform', href: '#platform' },
  { label: 'Single Decoder', href: '#decoder' },
  { label: 'Bulk Checker', href: '#bulk-checker' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Documentation', href: '#documentation' },
];

export function Navbar({ onLaunchDecoder }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLaunchClick = () => {
    setMobileOpen(false);
    onLaunchDecoder();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#071326]/85 backdrop-blur-md">
      <a
        href="#decoder"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F8FAFC]"
      >
        Skip to CIN decoder
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a
          href="#platform"
          className="flex items-center gap-2.5 text-[#F8FAFC]"
          aria-label="CINVERSE Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#0A1930] text-[#22D3EE]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-[#F8FAFC]">
              CINVERSE
            </span>
            <span className="text-[11px] leading-none text-[#94A3B8]">
              Corporate Identity Intelligence
            </span>
          </span>
        </a>

        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleLaunchClick}
            className="hidden rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-blue-500 md:inline-flex"
          >
            Launch Decoder
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#0A1930] p-2 text-[#F8FAFC] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-white/10 bg-[#0A1930] px-4 py-4 md:hidden"
        >
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleLaunchClick}
              className="mt-1 w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-[#F8FAFC] hover:bg-blue-500"
            >
              Launch Decoder
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
