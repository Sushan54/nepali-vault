import { ArrowUpRight } from 'lucide-react';
import { PLATFORM_PILLARS } from '../data/heritageData';

interface PillarsSectionProps {
  onOpenCommunity: () => void;
  onOpenShare: () => void;
  onScrollTo: (id: string) => void;
}

export function PillarsSection({
  onOpenCommunity,
  onOpenShare,
  onScrollTo,
}: PillarsSectionProps) {
  const handleAction = (target: string) => {
    if (target === 'open-community') {
      onOpenCommunity();
    } else if (target === 'open-share') {
      onOpenShare();
    } else if (target.startsWith('#')) {
      onScrollTo(target.slice(1));
    }
  };

  return (
    <section id="pillars" className="py-16 sm:py-24 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
            Platform Architecture
          </p>
          <h2
            className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#1C1917]"
            style={{ textWrap: 'balance' }}
          >
            Built for cultural preservation and discovery
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
            Six core capabilities uniting spatial mapping, archival stewardship, community storytelling, and responsible travel guidance.
          </p>
        </div>

        <div className="border-t border-[#D6CEBE] divide-y divide-[#E5DEC9]">
          {PLATFORM_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline group"
            >
              <span className="md:col-span-1 font-mono text-xs text-[#8A5A2B] tabular-nums">
                {pillar.index}.
              </span>
              <h3 className="md:col-span-4 font-serif text-2xl font-medium text-[#1C1917]">
                {pillar.title}
              </h3>
              <p className="md:col-span-5 text-sm leading-relaxed text-[#57534E]">
                {pillar.description}
              </p>
              <div className="md:col-span-2 md:text-right">
                <button
                  type="button"
                  onClick={() => handleAction(pillar.target)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:text-[#9E2A2B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {pillar.actionLabel}
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
