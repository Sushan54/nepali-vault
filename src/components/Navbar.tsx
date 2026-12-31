import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenCommunity: () => void;
  hasSavedProfile: boolean;
}

const NAV_LINKS = [
  { href: '#heritage', label: 'Heritage' },
  { href: '#map', label: 'Map' },
  { href: '#packages', label: 'Itineraries' },
  { href: '#media', label: 'Archive' },
  { href: '#pillars', label: 'Platform' },
];

export function Navbar({ onOpenCommunity, hasSavedProfile }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-50 h-16 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-serif text-[22px] sm:text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B] rounded-sm"
        >
          Nepal Cultural Vault
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#57534E]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#1C1917] border-b border-transparent hover:border-[#9E2A2B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCommunity}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-[13px] font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A2B]"
          >
            {hasSavedProfile ? 'Member Profile' : 'Join Archive'}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-[#1C1917] hover:bg-[#F2EDE4] rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="md:hidden bg-[#FAF8F4] border-b border-[#E5DEC9] shadow-lg animate-fade-slide-up">
          <nav aria-label="Mobile navigation" className="px-5 py-4 flex flex-col divide-y divide-[#EBE4D8]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-3.5 text-[15px] font-medium text-[#1C1917] hover:text-[#9E2A2B] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-4 pb-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCommunity();
                }}
                className="w-full py-3 px-4 text-sm font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
              >
                {hasSavedProfile ? 'Member Profile' : 'Join Archive'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
