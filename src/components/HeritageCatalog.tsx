import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Compass, MapPin, Search, X } from 'lucide-react';
import type { HeritageCategory, HeritageSite } from '../types/heritage';
import { SafeImage } from './SafeImage';

interface HeritageCatalogProps {
  sites: HeritageSite[];
  onLocateOnMap: (site: HeritageSite) => void;
  onRequestGuide: (siteName: string) => void;
}

const FILTER_OPTIONS: { id: 'all' | HeritageCategory; label: string }[] = [
  { id: 'all', label: 'All Sites' },
  { id: 'temple', label: 'Temples' },
  { id: 'stupa', label: 'Stupas' },
  { id: 'palace', label: 'Royal Palaces' },
  { id: 'festival', label: 'Festivals' },
  { id: 'pilgrimage', label: 'Pilgrimage' },
];

export function HeritageCatalog({
  sites,
  onLocateOnMap,
  onRequestGuide,
}: HeritageCatalogProps) {
  const [category, setCategory] = useState<'all' | HeritageCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedSite, setSelectedSite] = useState<HeritageSite | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') setSelectedSite(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredSites = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((site) => {
      const matchesCat = category === 'all' || site.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        site.name.toLowerCase().includes(q) ||
        site.district.toLowerCase().includes(q) ||
        site.province.toLowerCase().includes(q) ||
        site.summary.toLowerCase().includes(q) ||
        site.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [sites, category, query]);

  return (
    <section id="heritage" className="py-16 sm:py-24 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5DEC9]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
              Curated Catalogue
            </p>
            <h2
              className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              Cultural Heritage Sites
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Documented monuments, living sanctuaries, and seasonal traditions across Bagmati, Lumbini, and Gandaki provinces. Select any entry for architectural history and visitor etiquette.
            </p>
          </div>

          {/* Inline search field */}
          <div className="w-full lg:w-80 relative shrink-0">
            <label htmlFor="heritage-search" className="sr-only">
              Search heritage sites
            </label>
            <Search
              className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              id="heritage-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search site, district, or tradition..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F2EDE4]/70 border border-[#D6CEBE] rounded text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:bg-[#FAF8F4] focus:border-[#9E2A2B] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#78716C] hover:text-[#1C1917]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Interactive filter bar */}
        <div className="py-5 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EDE4] rounded"
            role="tablist"
            aria-label="Filter heritage sites by category"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B] ${
                    active
                      ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#78716C] tabular-nums">
            Showing {filteredSites.length} of {sites.length} curated records
          </p>
        </div>

        {/* Catalog grid */}
        {filteredSites.length === 0 ? (
          <div className="py-16 text-center border border-[#E5DEC9] rounded bg-[#F2EDE4]/40">
            <p className="font-serif text-xl text-[#1C1917]">No matching heritage records found</p>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Try clearing your search term or selecting a broader category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#1C1917] border border-[#D6CEBE] rounded hover:bg-[#FAF8F4] transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 mt-4">
            {filteredSites.map((site) => (
              <article key={site.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedSite(site)}
                  className="block w-full aspect-[4/3] overflow-hidden rounded bg-[#EBE4D8] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A2B]"
                >
                  <SafeImage
                    src={site.image}
                    alt={site.imageAlt}
                    fallbackTitle={site.name}
                    className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                  />
                </button>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#78716C]">
                  <span className="font-serif italic text-[13px] text-[#57534E]">
                    {site.figureNumber} · {site.categoryLabel}
                  </span>
                  <span className="font-mono tabular-nums text-[11px]">{site.established}</span>
                </div>

                <h3 className="mt-1.5 font-serif text-[25px] font-medium leading-tight text-[#1C1917] group-hover:text-[#9E2A2B] transition-colors">
                  <button
                    type="button"
                    onClick={() => setSelectedSite(site)}
                    className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                  >
                    {site.name}
                  </button>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#57534E] line-clamp-2 flex-1">
                  {site.summary}
                </p>

                <div className="mt-4 pt-3 border-t border-[#EBE4D8] flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#78716C] truncate">
                    {site.district}
                    {site.unesco ? ' · UNESCO Site' : ''}
                  </span>
                  <div className="flex items-center gap-4 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLocateOnMap(site)}
                      className="text-[#57534E] hover:text-[#9E2A2B] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSite(site)}
                      className="inline-flex items-center gap-1 text-[#1C1917] hover:text-[#9E2A2B] font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Details
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Museum Accession Detail Modal */}
      {selectedSite && (
        <div
          className="fixed inset-0 z-[90] bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedSite(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="site-modal-title"
        >
          <div
            className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E5DEC9] px-6 py-4 flex items-center justify-between gap-4">
              <div className="text-xs text-[#78716C] flex items-center gap-2 font-mono tabular-nums">
                <span>{selectedSite.accession}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans">{selectedSite.categoryLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSite(null)}
                className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]"
                aria-label="Close site details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-6">
                  <div className="aspect-[4/3] overflow-hidden rounded bg-[#EBE4D8]">
                    <SafeImage
                      src={selectedSite.image}
                      alt={selectedSite.imageAlt}
                      fallbackTitle={selectedSite.name}
                    />
                  </div>
                  <p className="mt-2 font-serif italic text-xs text-[#78716C]">
                    {selectedSite.figureNumber} — {selectedSite.subtitle}
                  </p>

                  {/* Accession definition list */}
                  <dl className="mt-6 border-t border-[#E5DEC9] divide-y divide-[#EBE4D8] text-sm">
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#78716C]">Province</dt>
                      <dd className="text-right font-medium text-[#1C1917]">{selectedSite.province}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#78716C]">Established</dt>
                      <dd className="text-right font-medium text-[#1C1917] tabular-nums">{selectedSite.established}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#78716C]">Coordinates</dt>
                      <dd className="text-right font-mono text-xs text-[#1C1917] tabular-nums">
                        {selectedSite.coordinates.lat.toFixed(4)}° N, {selectedSite.coordinates.lng.toFixed(4)}° E
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#78716C]">Local Guides</dt>
                      <dd className="text-right font-medium text-[#1C1917] tabular-nums">
                        {selectedSite.guidesAvailable} community listed
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between gap-4">
                      <dt className="text-[#78716C]">Best Time</dt>
                      <dd className="text-right text-[#1C1917]">{selectedSite.bestTime}</dd>
                    </div>
                  </dl>
                </div>

                <div className="md:col-span-6">
                  <h3
                    id="site-modal-title"
                    className="font-serif text-3xl sm:text-4xl font-medium leading-tight text-[#1C1917]"
                  >
                    {selectedSite.name}
                  </h3>
                  <p className="mt-4 text-[15px] leading-[1.72] text-[#44403C]">
                    {selectedSite.history}
                  </p>

                  <div className="mt-6 pt-5 border-t border-[#E5DEC9]">
                    <h4 className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-3">
                      Cultural Significance
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#44403C]">
                      {selectedSite.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="text-[#9E2A2B] mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 bg-[#9E2A2B]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#E5DEC9]">
                    <h4 className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-3">
                      Visitor Etiquette
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#57534E]">
                      {selectedSite.etiquette.map((item) => (
                        <li key={item} className="leading-relaxed">
                          — {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 p-4 rounded bg-[#F2EDE4] text-xs leading-relaxed text-[#57534E]">
                    <strong className="font-medium text-[#1C1917]">3D &amp; AR Archive Note: </strong>
                    {selectedSite.hasSpatialModelNote}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onLocateOnMap(selectedSite);
                        setSelectedSite(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                      Locate on Map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const siteName = selectedSite.name;
                        setSelectedSite(null);
                        onRequestGuide(siteName);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1C1917] border border-[#D6CEBE] hover:bg-[#F2EDE4] rounded transition-colors cursor-pointer"
                    >
                      <Compass className="w-4 h-4" aria-hidden="true" />
                      Connect with a Guide
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
