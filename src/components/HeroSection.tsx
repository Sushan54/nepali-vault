import { ArrowRight, MapPin } from 'lucide-react';
import { ARCHIVE_SUMMARY_STATS, HERO_IMAGE } from '../data/heritageData';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onOpenShare: () => void;
  onScrollTo: (id: string) => void;
}

export function HeroSection({ onOpenShare, onScrollTo }: HeroSectionProps) {
  return (
    <section id="top" className="pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial lead column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-1">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-5">
                Digital Heritage Archive · Kathmandu, Nepal
              </p>

              <h1
                className="font-serif text-[clamp(2.5rem,4.4vw,4rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#1C1917]"
                style={{ textWrap: 'balance' }}
              >
                Preserving Nepal’s living temples, craft, and memory.
              </h1>

              <p className="mt-6 text-[16px] leading-[1.68] text-[#57534E] max-w-[46ch]">
                Explore ancient stupas, Malla-era royal squares, seasonal festivals, and curated Himalayan journeys—documented with spatial coordinates, historical context, and local cultural etiquette.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={() => onScrollTo('map')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A2B]"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                Explore Cultural Map
              </button>

              <button
                type="button"
                onClick={() => onScrollTo('packages')}
                className="inline-flex items-center gap-1.5 py-2 text-sm font-medium text-[#1C1917] border-b border-[#1C1917]/40 hover:border-[#9E2A2B] hover:text-[#9E2A2B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B] rounded-sm"
              >
                Plan an Itinerary
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 pt-5 border-t border-[#E5DEC9] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#78716C]">
              <span>UNESCO Heritage Reference</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenShare}
                className="text-[#57534E] hover:text-[#9E2A2B] underline underline-offset-4 decoration-[#D6CEBE] hover:decoration-[#9E2A2B] transition-colors cursor-pointer"
              >
                Contribute archival media
              </button>
            </div>
          </div>

          {/* Focal editorial photograph */}
          <figure className="lg:col-span-7 flex flex-col">
            <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[430px] overflow-hidden rounded bg-[#EBE4D8]">
              <SafeImage
                src={HERO_IMAGE}
                alt="Golden sunrise across Bhaktapur Durbar Square and the five-tiered Nyatapola pagoda temple with distant Himalayan peaks"
                loading="eager"
                fallbackTitle="Bhaktapur Durbar Square"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
              <span className="font-serif italic text-[13px] text-[#57534E]">
                Plate 01 — Nyatapola Temple &amp; Taumadhi Square at dawn, Bhaktapur
              </span>
              <span className="font-mono tabular-nums text-[11px]">
                27.6710° N, 85.4295° E
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Full-width archival index row below the split */}
        <dl className="mt-12 pt-8 border-t border-[#E5DEC9] grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {ARCHIVE_SUMMARY_STATS.map((item) => (
            <div key={item.label}>
              <dt className="text-xs text-[#78716C] leading-snug">{item.label}</dt>
              <dd className="mt-1 font-serif text-3xl font-medium text-[#1C1917] tabular-nums tracking-tight">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
