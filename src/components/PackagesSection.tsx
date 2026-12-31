import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  Loader2,
  MapPin,
  Printer,
  Users,
  X,
} from 'lucide-react';
import type { GeneratedItinerary, SavedInquiry, TravelPackage } from '../types/heritage';
import { loadInquiries, saveInquiries } from '../lib/storage';
import { SafeImage } from './SafeImage';
import { useToast } from './Toast';

interface PackagesSectionProps {
  packages: TravelPackage[];
  onRequestGuide: (context: string) => void;
}

const INTEREST_OPTIONS = [
  'Temples & Sanctuaries',
  'Festivals & Rituals',
  'Himalayan Trekking',
  'Wildlife & Terai',
  'Newari & Nepali Cuisine',
  'Traditional Arts & Crafts',
];

export function PackagesSection({ packages, onRequestGuide }: PackagesSectionProps) {
  const { notify } = useToast();

  // Detail & inquiry modal state
  const [detailPkg, setDetailPkg] = useState<TravelPackage | null>(null);
  const [bookingPkg, setBookingPkg] = useState<TravelPackage | null>(null);
  const [savedInquiries, setSavedInquiries] = useState<SavedInquiry[]>([]);

  // Booking inquiry form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [preferredDate, setPreferredDate] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingError, setBookingError] = useState('');

  // AI Itinerary Planner form state
  const [duration, setDuration] = useState('7');
  const [budget, setBudget] = useState('Moderate (रू 50,000–1,00,000)');
  const [travelStyle, setTravelStyle] = useState('Cultural Immersion');
  const [companions, setCompanions] = useState('Solo or Couple');
  const [interests, setInterests] = useState<string[]>([
    'Temples & Sanctuaries',
    'Traditional Arts & Crafts',
  ]);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);

  useEffect(() => {
    setSavedInquiries(loadInquiries());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailPkg(null);
        setBookingPkg(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleOpenBooking = (pkg: TravelPackage) => {
    setBookingError('');
    setBookingPkg(pkg);
  };

  const handleSubmitBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingPkg) return;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) {
      setBookingError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setBookingError('Please enter a valid email address.');
      return;
    }
    if (!preferredDate) {
      setBookingError('Please choose a preferred start date.');
      return;
    }

    const inquiry: SavedInquiry = {
      id: `INQ-${Date.now().toString(36).toUpperCase()}`,
      packageTitle: bookingPkg.title,
      fullName: cleanName,
      email: cleanEmail,
      travelers,
      preferredDate,
      notes: bookingNotes.trim(),
      submittedAt: new Date().toISOString(),
    };

    const next = [inquiry, ...savedInquiries];
    setSavedInquiries(next);
    saveInquiries(next);

    notify(
      `Inquiry saved locally for ${bookingPkg.title} (${inquiry.id}). No payment or server booking was processed.`,
      'success'
    );
    setBookingPkg(null);
    setFullName('');
    setEmail('');
    setTravelers(2);
    setPreferredDate('');
    setBookingNotes('');
    setBookingError('');
  };

  const handleGenerateItinerary = async (e: FormEvent) => {
    e.preventDefault();
    setAiError('');
    setGenerating(true);

    try {
      const response = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration: Number(duration),
          budget,
          travelStyle,
          companions,
          interests,
          notes: additionalInfo.trim(),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        itinerary?: GeneratedItinerary;
        error?: string;
      };

      if (!response.ok || !data.itinerary) {
        setAiError(
          data.error ||
            'Unable to generate an itinerary right now. Please try again shortly.'
        );
        return;
      }

      setItinerary(data.itinerary);
      notify('Custom cultural itinerary prepared.', 'success');
    } catch {
      setAiError(
        'Network error reaching the itinerary planner. Please check your connection and try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section id="packages" className="py-16 sm:py-24 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5DEC9]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
              Curated Journeys
            </p>
            <h2
              className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              Heritage Itineraries &amp; Planner
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Reference itineraries across Kathmandu Valley, Annapurna, and Lumbini—or compose a tailored multi-day route using our server-side Gemini planner.
            </p>
          </div>
          {savedInquiries.length > 0 && (
            <p className="text-xs text-[#57534E] tabular-nums shrink-0">
              {savedInquiries.length} saved local {savedInquiries.length === 1 ? 'inquiry' : 'inquiries'}
            </p>
          )}
        </div>

        {/* 3 Curated packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
          {packages.map((pkg) => (
            <article key={pkg.id} className="flex flex-col bg-[#FAF8F4] border border-[#E5DEC9] rounded overflow-hidden">
              <button
                type="button"
                onClick={() => setDetailPkg(pkg)}
                className="aspect-[16/10] w-full overflow-hidden bg-[#EBE4D8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E2A2B]"
              >
                <SafeImage
                  src={pkg.image}
                  alt={pkg.imageAlt}
                  fallbackTitle={pkg.title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
                  <span>{pkg.category}</span>
                  <span className="font-mono text-[11px]">{pkg.code}</span>
                </div>

                <h3 className="mt-2 font-serif text-[25px] font-medium leading-tight text-[#1C1917]">
                  {pkg.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#57534E] flex-1">
                  {pkg.summary}
                </p>

                <dl className="mt-5 pt-4 border-t border-[#EBE4D8] space-y-2 text-xs text-[#57534E]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-[#78716C]">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      Duration
                    </dt>
                    <dd className="font-medium text-[#1C1917]">{pkg.duration}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-[#78716C]">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      Regions
                    </dt>
                    <dd className="font-medium text-[#1C1917] text-right">{pkg.regions}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="inline-flex items-center gap-1.5 text-[#78716C]">
                      <Users className="w-3.5 h-3.5" aria-hidden="true" />
                      Format
                    </dt>
                    <dd className="font-medium text-[#1C1917]">{pkg.groupSize}</dd>
                  </div>
                </dl>

                <div className="mt-5 pt-4 border-t border-[#EBE4D8] flex items-end justify-between gap-3">
                  <div>
                    <span className="block text-[11px] text-[#78716C]">Estimated per traveler</span>
                    <span className="font-mono text-lg font-medium text-[#1C1917] tabular-nums">
                      {pkg.priceFormatted}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDetailPkg(pkg)}
                      className="px-3 py-2 text-xs font-medium text-[#1C1917] border border-[#D6CEBE] hover:bg-[#F2EDE4] rounded transition-colors cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenBooking(pkg)}
                      className="px-3.5 py-2 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
                    >
                      Inquire
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* AI Personalized Itinerary Planner */}
        <div className="mt-16 pt-14 border-t border-[#D6CEBE] grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
              Personalized Planning
            </p>
            <h3 className="font-serif text-3xl sm:text-4xl font-medium leading-tight text-[#1C1917]">
              Design a custom cultural route
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              Specify your trip length, NPR budget tier, travel style, and interests. Our backend queries Gemini to return a structured day-by-day route with realistic regional pacing and temple etiquette notes.
            </p>

            <form onSubmit={handleGenerateItinerary} className="mt-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trip-duration" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Duration (Days)
                  </label>
                  <input
                    id="trip-duration"
                    type="number"
                    min={1}
                    max={21}
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="trip-budget" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Budget Tier (NPR)
                  </label>
                  <select
                    id="trip-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option value="Budget (रू 30,000–50,000)">Budget (रू 30,000–50,000)</option>
                    <option value="Moderate (रू 50,000–1,00,000)">Moderate (रू 50,000–1,00,000)</option>
                    <option value="Luxury (रू 1,00,000+)">Luxury (रू 1,00,000+)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trip-style" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Travel Style
                  </label>
                  <select
                    id="trip-style"
                    value={travelStyle}
                    onChange={(e) => setTravelStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option>Cultural Immersion</option>
                    <option>Slow Heritage &amp; Crafts</option>
                    <option>Spiritual Pilgrimage</option>
                    <option>Trekking &amp; Mountain Villages</option>
                    <option>Photography &amp; Architecture</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="trip-companions" className="block text-xs font-medium text-[#44403C] mb-1.5">
                    Companions
                  </label>
                  <select
                    id="trip-companions"
                    value={companions}
                    onChange={(e) => setCompanions(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option>Solo or Couple</option>
                    <option>Family with Children</option>
                    <option>Small Group of Friends</option>
                    <option>Academic / Research Team</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#44403C] mb-2">
                  Areas of Interest
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const checked = interests.includes(item);
                    return (
                      <label
                        key={item}
                        className={`flex items-center gap-2 px-3 py-2 text-xs rounded border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#F2EDE4] border-[#8A5A2B]/50 text-[#1C1917] font-medium'
                            : 'bg-[#FAF8F4] border-[#E5DEC9] text-[#57534E] hover:border-[#D6CEBE]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleInterest(item)}
                          className="accent-[#9E2A2B]"
                        />
                        <span className="truncate">{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="trip-notes" className="block text-xs font-medium text-[#44403C] mb-1.5">
                  Optional Preferences
                </label>
                <textarea
                  id="trip-notes"
                  rows={2}
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  maxLength={500}
                  placeholder="Preferred season, pace, accessibility needs, or regions to prioritize..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-medium text-[#FAF8F4] bg-[#1C1917] hover:bg-[#9E2A2B] disabled:opacity-60 rounded transition-colors cursor-pointer"
              >
                {generating && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {generating ? 'Composing Itinerary...' : 'Generate Custom Itinerary'}
              </button>
            </form>
          </div>

          {/* Right column: Live itinerary output / empty / error state */}
          <div className="lg:col-span-7 bg-[#F2EDE4]/65 border border-[#D6CEBE] rounded p-6 sm:p-8 min-h-[420px] flex flex-col">
            {aiError && (
              <div className="mb-5 p-4 rounded bg-[#FAF8F4] border border-[#9E2A2B]/35 text-sm text-[#7A1E1F] flex items-start gap-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E2A2B]" aria-hidden="true" />
                <div>
                  <p className="font-medium">Itinerary generation failed</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E]">{aiError}</p>
                </div>
              </div>
            )}

            {generating ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                <Loader2 className="w-7 h-7 animate-spin text-[#9E2A2B] mb-4" aria-hidden="true" />
                <p className="font-serif text-2xl text-[#1C1917]">Preparing your heritage route</p>
                <p className="mt-1.5 text-sm text-[#57534E] max-w-sm">
                  Balancing regional travel pacing, monument highlights, and seasonal conditions.
                </p>
              </div>
            ) : itinerary ? (
              <div className="animate-fade-slide-up">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#D6CEBE]">
                  <div>
                    <p className="text-xs font-medium tracking-wider text-[#8A5A2B]">
                      Tailored Route · {itinerary.bestSeason}
                    </p>
                    <h4 className="mt-1 font-serif text-3xl font-medium text-[#1C1917]">
                      {itinerary.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#57534E] border border-[#D6CEBE] bg-[#FAF8F4] hover:text-[#1C1917] rounded transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    Print
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#44403C]">
                  {itinerary.summary}
                </p>

                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#D6CEBE] text-xs">
                  <div>
                    <dt className="text-[#78716C]">Estimated Range</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium text-[#1C1917] tabular-nums">
                      {itinerary.estimatedCostNpr}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#78716C]">Regions Covered</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1917]">
                      {itinerary.regions.join(' · ')}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 divide-y divide-[#D6CEBE]/70">
                  {itinerary.days.map((day) => (
                    <div key={day.dayLabel + day.location} className="py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-mono text-xs text-[#9E2A2B] font-medium">
                          {day.dayLabel} · {day.location}
                        </span>
                        <span className="text-xs text-[#78716C]">{day.focus}</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm text-[#44403C]">
                        {day.activities.map((act) => (
                          <li key={act} className="leading-relaxed">
                            — {act}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-5 border-t border-[#D6CEBE]">
                  <h5 className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
                    Cultural Etiquette &amp; Field Notes
                  </h5>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#57534E]">
                    {itinerary.etiquetteNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#8A5A2B] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center py-8">
                <p className="font-serif italic text-xl text-[#57534E]">
                  Your custom itinerary will appear here.
                </p>
                <p className="mt-2 text-sm text-[#78716C] max-w-md leading-relaxed">
                  Adjust the parameters on the left to generate a grounded day-by-day cultural route with NPR estimates, regional highlights, and respectful monument guidance.
                </p>
                <div className="mt-6 pt-5 border-t border-[#D6CEBE] flex flex-wrap gap-6 text-xs text-[#78716C]">
                  <span>Kathmandu Valley Craft Routes</span>
                  <span>Lumbini Pilgrimage</span>
                  <span>Annapurna Village Treks</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Package Detail Modal */}
      {detailPkg && (
        <div
          className="fixed inset-0 z-[90] bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setDetailPkg(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pkg-detail-title"
        >
          <div
            className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#FAF8F4]/95 border-b border-[#E5DEC9] px-6 py-4 flex items-center justify-between">
              <span className="font-mono text-xs text-[#78716C]">
                {detailPkg.code} · {detailPkg.duration}
              </span>
              <button
                type="button"
                onClick={() => setDetailPkg(null)}
                className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Close package details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="aspect-[16/9] overflow-hidden rounded bg-[#EBE4D8] mb-6">
                <SafeImage src={detailPkg.image} alt={detailPkg.imageAlt} fallbackTitle={detailPkg.title} />
              </div>

              <h3 id="pkg-detail-title" className="font-serif text-3xl sm:text-4xl font-medium">
                {detailPkg.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">{detailPkg.summary}</p>

              <div className="mt-6 pt-5 border-t border-[#E5DEC9]">
                <h4 className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-3">
                  Route Outline
                </h4>
                <div className="divide-y divide-[#EBE4D8]">
                  {detailPkg.itinerary.map((step) => (
                    <div key={step.day} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm">
                      <span className="sm:col-span-3 font-mono text-xs text-[#9E2A2B] pt-0.5">
                        {step.day}
                      </span>
                      <div className="sm:col-span-9">
                        <p className="font-medium text-[#1C1917]">{step.title}</p>
                        <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">{step.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E5DEC9]">
                <h4 className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-3">
                  Included in Estimate
                </h4>
                <ul className="space-y-1.5 text-sm text-[#44403C]">
                  {detailPkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#8A5A2B] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-xs text-[#78716C]">Reference rate per traveler</span>
                  <span className="font-mono text-2xl font-medium tabular-nums">
                    {detailPkg.priceFormatted}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const title = detailPkg.title;
                      setDetailPkg(null);
                      onRequestGuide(title);
                    }}
                    className="px-4 py-2.5 text-xs font-medium text-[#1C1917] border border-[#D6CEBE] hover:bg-[#F2EDE4] rounded cursor-pointer"
                  >
                    Ask About Guides
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const pkg = detailPkg;
                      setDetailPkg(null);
                      handleOpenBooking(pkg);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded cursor-pointer"
                  >
                    Submit Inquiry
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Inquiry Modal */}
      {bookingPkg && (
        <div
          className="fixed inset-0 z-[95] bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setBookingPkg(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <div
            className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-lg rounded border border-[#D6CEBE] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between">
              <h3 id="booking-modal-title" className="font-serif text-2xl font-medium">
                Itinerary Inquiry
              </h3>
              <button
                type="button"
                onClick={() => setBookingPkg(null)}
                className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Close inquiry modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
              <div className="p-3.5 rounded bg-[#F2EDE4] text-sm">
                <p className="font-medium text-[#1C1917]">{bookingPkg.title}</p>
                <p className="text-xs text-[#57534E] mt-0.5 tabular-nums">
                  {bookingPkg.duration} · {bookingPkg.priceFormatted} est. per person
                </p>
              </div>

              {bookingError && (
                <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 rounded px-3 py-2">
                  {bookingError}
                </p>
              )}

              <div>
                <label htmlFor="inq-name" className="block text-xs font-medium text-[#44403C] mb-1">
                  Full Name
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div>
                <label htmlFor="inq-email" className="block text-xs font-medium text-[#44403C] mb-1">
                  Email Address
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-date" className="block text-xs font-medium text-[#44403C] mb-1">
                    Preferred Start Date
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <div>
                  <label htmlFor="inq-travelers" className="block text-xs font-medium text-[#44403C] mb-1">
                    Travelers
                  </label>
                  <input
                    id="inq-travelers"
                    type="number"
                    min={1}
                    max={16}
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded tabular-nums focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-notes" className="block text-xs font-medium text-[#44403C] mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  id="inq-notes"
                  rows={2}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="Language preferences, dietary notes, or custom dates..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <p className="text-[11px] leading-relaxed text-[#78716C]">
                Note: This web edition saves inquiry drafts locally in your browser. No online payment or external reservation is charged.
              </p>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingPkg(null)}
                  className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
                >
                  Save Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
