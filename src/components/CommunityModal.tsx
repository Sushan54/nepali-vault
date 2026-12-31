import { useEffect, useState, type FormEvent } from 'react';
import { LocateFixed, X } from 'lucide-react';
import type { CommunityProfile } from '../types/heritage';
import { CULTURAL_INTEREST_OPTIONS, GUIDE_SITES_OPTIONS } from '../data/heritageData';
import { saveCommunityProfile } from '../lib/storage';
import { useToast } from './Toast';

interface CommunityModalProps {
  open: boolean;
  initialTab: 'profile' | 'guide';
  initialContext?: string;
  savedProfile: CommunityProfile | null;
  onClose: () => void;
  onSaved: (profile: CommunityProfile) => void;
}

export function CommunityModal({
  open,
  initialTab,
  initialContext,
  savedProfile,
  onClose,
  onSaved,
}: CommunityModalProps) {
  const { notify } = useToast();
  const [tab, setTab] = useState<'profile' | 'guide'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [expertise, setExpertise] = useState('Cultural Enthusiast');
  const [interests, setInterests] = useState<string[]>(['Architecture', 'Festivals']);
  const [contribution, setContribution] = useState('');

  // Guide fields
  const [guideExperience, setGuideExperience] = useState('');
  const [guideLanguages, setGuideLanguages] = useState('English, Nepali');
  const [guideSpecialization, setGuideSpecialization] = useState('Religious Sites');
  const [guideAvailability, setGuideAvailability] = useState('Weekends Only');
  const [guideSites, setGuideSites] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setError('');

    if (savedProfile) {
      setFullName(savedProfile.fullName);
      setEmail(savedProfile.email);
      setLocation(savedProfile.location);
      setExpertise(savedProfile.expertise);
      setInterests(savedProfile.interests);
      setContribution(savedProfile.contribution);
      setGuideExperience(savedProfile.guideExperience || '');
      setGuideLanguages(savedProfile.guideLanguages || 'English, Nepali');
      setGuideSpecialization(savedProfile.guideSpecialization || 'Religious Sites');
      setGuideAvailability(savedProfile.guideAvailability || 'Weekends Only');
      setGuideSites(savedProfile.guideSites || []);
    } else if (initialContext) {
      setContribution(`Interested in connecting with a local cultural guide for ${initialContext}.`);
    }
  }, [open, initialTab, initialContext, savedProfile]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported in this browser.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
        notify('Coordinates filled from your browser location.', 'success');
      },
      () => {
        notify('Unable to detect location. Please enter your city or district manually.', 'info');
      }
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    const profile: CommunityProfile = {
      fullName: fullName.trim(),
      email: email.trim(),
      location: location.trim(),
      expertise,
      interests,
      contribution: contribution.trim(),
      isGuideApplicant: tab === 'guide' || Boolean(savedProfile?.isGuideApplicant),
      guideExperience: guideExperience.trim(),
      guideLanguages: guideLanguages.trim(),
      guideSpecialization,
      guideAvailability,
      guideSites,
      savedAt: new Date().toISOString(),
    };

    saveCommunityProfile(profile);
    onSaved(profile);
    notify(
      tab === 'guide'
        ? 'Guide profile draft saved locally in this browser.'
        : 'Community profile saved locally in this browser.',
      'success'
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="community-modal-title"
    >
      <div
        className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded border border-[#D6CEBE] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#FAF8F4]/95 px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between">
          <div>
            <h3 id="community-modal-title" className="font-serif text-2xl font-medium">
              Join the Cultural Community
            </h3>
            <p className="text-xs text-[#78716C]">
              Preserve Nepal’s heritage as a member contributor or volunteer guide
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            aria-label="Close community modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex gap-1 p-1 bg-[#F2EDE4] rounded">
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`flex-1 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                tab === 'profile' ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm' : 'text-[#57534E]'
              }`}
            >
              Member Profile
            </button>
            <button
              type="button"
              onClick={() => setTab('guide')}
              className={`flex-1 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                tab === 'guide' ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm' : 'text-[#57534E]'
              }`}
            >
              Become a Guide
            </button>
          </div>

          {error && (
            <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 rounded px-3 py-2">
              {error}
            </p>
          )}

          {tab === 'profile' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="comm-name" className="block text-xs font-medium text-[#44403C] mb-1">
                    Full Name
                  </label>
                  <input
                    id="comm-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <div>
                  <label htmlFor="comm-email" className="block text-xs font-medium text-[#44403C] mb-1">
                    Email Address
                  </label>
                  <input
                    id="comm-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="comm-loc" className="block text-xs font-medium text-[#44403C] mb-1">
                    Location
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="comm-loc"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City or district"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                    />
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      title="Detect current coordinates"
                      className="px-3 border border-[#D6CEBE] rounded text-[#57534E] hover:text-[#9E2A2B] hover:bg-[#F2EDE4] cursor-pointer"
                      aria-label="Detect current location"
                    >
                      <LocateFixed className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="comm-bg" className="block text-xs font-medium text-[#44403C] mb-1">
                    Background
                  </label>
                  <select
                    id="comm-bg"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option>Student</option>
                    <option>Researcher / Academic</option>
                    <option>Artist / Creator</option>
                    <option>Cultural Worker</option>
                    <option>Cultural Enthusiast</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#44403C] mb-2">
                  Cultural Interests
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CULTURAL_INTEREST_OPTIONS.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 text-xs px-3 py-2 border border-[#E5DEC9] rounded cursor-pointer hover:bg-[#F2EDE4]/50"
                    >
                      <input
                        type="checkbox"
                        checked={interests.includes(item)}
                        onChange={() => toggleItem(interests, item, setInterests)}
                        className="accent-[#9E2A2B]"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="comm-contrib" className="block text-xs font-medium text-[#44403C] mb-1">
                  How would you like to contribute?
                </label>
                <textarea
                  id="comm-contrib"
                  rows={2}
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="g-exp" className="block text-xs font-medium text-[#44403C] mb-1">
                    Years of Experience
                  </label>
                  <input
                    id="g-exp"
                    type="text"
                    value={guideExperience}
                    onChange={(e) => setGuideExperience(e.target.value)}
                    placeholder="e.g., 4 years in Kathmandu Valley"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <div>
                  <label htmlFor="g-lang" className="block text-xs font-medium text-[#44403C] mb-1">
                    Languages Spoken
                  </label>
                  <input
                    id="g-lang"
                    type="text"
                    value={guideLanguages}
                    onChange={(e) => setGuideLanguages(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="g-spec" className="block text-xs font-medium text-[#44403C] mb-1">
                    Specialization
                  </label>
                  <select
                    id="g-spec"
                    value={guideSpecialization}
                    onChange={(e) => setGuideSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option>Religious Sites</option>
                    <option>Historical Monuments</option>
                    <option>Architectural Heritage</option>
                    <option>Cultural Festivals</option>
                    <option>Traditional Arts &amp; Crafts</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="g-avail" className="block text-xs font-medium text-[#44403C] mb-1">
                    Availability
                  </label>
                  <select
                    id="g-avail"
                    value={guideAvailability}
                    onChange={(e) => setGuideAvailability(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  >
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Weekends Only</option>
                    <option>Flexible</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#44403C] mb-2">
                  Nearby Sites You Can Guide
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {GUIDE_SITES_OPTIONS.map((site) => (
                    <label
                      key={site}
                      className="flex items-center gap-2 text-xs px-3 py-2 border border-[#E5DEC9] rounded cursor-pointer hover:bg-[#F2EDE4]/50"
                    >
                      <input
                        type="checkbox"
                        checked={guideSites.includes(site)}
                        onChange={() => toggleItem(guideSites, site, setGuideSites)}
                        className="accent-[#9E2A2B]"
                      />
                      <span>{site}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          <p className="text-[11px] leading-relaxed text-[#78716C]">
            Note: No external account server is configured yet—your member profile and guide preferences are stored locally in this browser.
          </p>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#E5DEC9]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
            >
              {tab === 'guide' ? 'Save Guide Profile' : 'Save Member Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
