import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Heart, ImagePlus, Play, Upload, X } from 'lucide-react';
import type { MediaItem } from '../types/heritage';
import { loadLikedMedia, loadUserMedia, saveLikedMedia, saveUserMedia } from '../lib/storage';
import { SafeImage } from './SafeImage';
import { useToast } from './Toast';

interface MediaArchiveProps {
  baseItems: MediaItem[];
  shareModalOpen: boolean;
  onCloseShare: () => void;
  onOpenShare: () => void;
}

const PHOTO_CATEGORIES = ['Architecture', 'Festivals', 'Daily Life', 'Rituals', 'Arts & Crafts'];
const VIDEO_CATEGORIES = ['Performances', 'Festivals', 'Interviews', 'Rituals', 'Documentary'];

export function MediaArchive({
  baseItems,
  shareModalOpen,
  onCloseShare,
  onOpenShare,
}: MediaArchiveProps) {
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<'video' | 'photo'>('video');
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [userItems, setUserItems] = useState<MediaItem[]>([]);
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);

  // Share form state
  const [uploadType, setUploadType] = useState<'photo' | 'video'>('photo');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [contributor, setContributor] = useState('');
  const [category, setCategory] = useState('Architecture');
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLikedIds(loadLikedMedia());
    setUserItems(loadUserMedia());
  }, []);

  useEffect(() => {
    setCategory(uploadType === 'photo' ? PHOTO_CATEGORIES[0] : VIDEO_CATEGORIES[0]);
    setPreviewUrl('');
    setSelectedFileName('');
    setFormError('');
  }, [uploadType]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        onCloseShare();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCloseShare]);

  const allItems = useMemo(() => [...userItems, ...baseItems], [userItems, baseItems]);

  const visibleItems = useMemo(
    () => allItems.filter((item) => item.type === activeTab),
    [allItems, activeTab]
  );

  const toggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveLikedMedia(next);
      return next;
    });
  };

  const handleFileChange = (file?: File) => {
    setFormError('');
    if (!file) return;

    if (uploadType === 'photo') {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setFormError('Please select a JPG, PNG, or WebP photograph.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setFormError('Photographs must be under 10 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPreviewUrl(reader.result);
          setSelectedFileName(file.name);
        }
      };
      reader.readAsDataURL(file);
    } else {
      if (!['video/mp4', 'video/quicktime', 'video/webm'].includes(file.type)) {
        setFormError('Please select an MP4, MOV, or WebM video file.');
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        setFormError('Videos must be under 100 MB.');
        return;
      }
      setSelectedFileName(file.name);
      setPreviewUrl('/src/assets/images/boudhanath-stupa.jpg');
    }
  };

  const handleSubmitMedia = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 3 || description.trim().length < 8 || location.trim().length < 2) {
      setFormError('Please provide a descriptive title, brief context, and location.');
      return;
    }

    const name = contributor.trim() || 'Community Contributor';
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    const newItem: MediaItem = {
      id: `user-${Date.now()}`,
      accession: `LOC-${new Date().getFullYear()}-${String(userItems.length + 1).padStart(2, '0')}`,
      type: uploadType,
      category,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      contributor: name,
      contributorInitials: initials || 'CC',
      viewsLabel: 'Saved locally',
      likes: 0,
      comments: 0,
      duration: uploadType === 'video' ? 'Local clip' : undefined,
      image: previewUrl || '/src/assets/images/kathmandu-heritage.jpg',
      imageAlt: `${title.trim()} — ${location.trim()}`,
      isUserSubmitted: true,
      createdAt: new Date().toISOString(),
    };

    const next = [newItem, ...userItems];
    const stored = saveUserMedia(next);
    if (!stored) {
      // Fallback without embedding large base64 data URL if quota exceeded
      const slim = [{ ...newItem, image: '/src/assets/images/kathmandu-heritage.jpg' }, ...userItems];
      saveUserMedia(slim);
      setUserItems(slim);
      notify('Entry saved locally without the full image file due to browser storage limits.', 'info');
    } else {
      setUserItems(next);
      notify('Contribution added to your local archive view.', 'success');
    }

    setActiveTab(uploadType);
    setTitle('');
    setDescription('');
    setLocation('');
    setContributor('');
    setPreviewUrl('');
    setSelectedFileName('');
    onCloseShare();
  };

  return (
    <section id="media" className="py-16 sm:py-24 bg-[#F2EDE4]/55 border-b border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#D6CEBE]">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#8A5A2B] mb-2">
              Community Archive
            </p>
            <h2
              className="font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#1C1917]"
              style={{ textWrap: 'balance' }}
            >
              Contributed Films &amp; Photography
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Documenting masked dances, handloom textiles, sacred scrolls, and twilight rituals across Nepal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-1 p-1 bg-[#E7DFD2] rounded"
              role="tablist"
              aria-label="Archive media type"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'video'}
                onClick={() => setActiveTab('video')}
                className={`px-4 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'video'
                    ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Documentary Studies
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'photo'}
                onClick={() => setActiveTab('photo')}
                className={`px-4 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'photo'
                    ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Photography
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              Share Media
            </button>
          </div>
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-10">
          {visibleItems.map((item) => {
            const isLiked = likedIds.includes(item.id);
            const likeCount = item.likes + (isLiked ? 1 : 0);

            return (
              <article key={item.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="relative block w-full aspect-[4/3] overflow-hidden rounded bg-[#EBE4D8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#9E2A2B]"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  {item.type === 'video' && (
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/60 via-transparent to-transparent flex items-end justify-between p-4">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FAF8F4]/95 text-[#1C1917] shadow-sm">
                        <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                      {item.duration && (
                        <span className="font-mono text-[11px] text-[#FAF8F4] tabular-nums">
                          {item.duration}
                        </span>
                      )}
                    </div>
                  )}
                </button>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#78716C]">
                  <span>
                    {item.category}
                    {item.isUserSubmitted ? ' · Local draft' : ''}
                  </span>
                  <span className="font-mono text-[11px]">{item.accession}</span>
                </div>

                <h3 className="mt-1.5 font-serif text-[23px] font-medium leading-tight text-[#1C1917]">
                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="text-left hover:text-[#9E2A2B] transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#57534E] line-clamp-2 flex-1">
                  {item.description}
                </p>

                <div className="mt-4 pt-3 border-t border-[#D6CEBE]/70 flex items-center justify-between gap-3 text-xs text-[#57534E]">
                  <span className="truncate">
                    {item.contributor} · {item.viewsLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleLike(item.id)}
                    aria-pressed={isLiked}
                    aria-label={isLiked ? `Remove appreciation for ${item.title}` : `Appreciate ${item.title}`}
                    className={`inline-flex items-center gap-1.5 font-mono tabular-nums cursor-pointer transition-colors ${
                      isLiked ? 'text-[#9E2A2B]' : 'text-[#57534E] hover:text-[#9E2A2B]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                    {likeCount}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Archive Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[90] bg-[#1C1917]/75 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
        >
          <div
            className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between">
              <span className="font-mono text-xs text-[#78716C]">
                {lightboxItem.accession} · {lightboxItem.category}
              </span>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Close archive viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="aspect-[16/10] w-full overflow-hidden rounded bg-[#EBE4D8]">
                <SafeImage
                  src={lightboxItem.image}
                  alt={lightboxItem.imageAlt}
                  fallbackTitle={lightboxItem.title}
                />
              </div>

              {lightboxItem.type === 'video' && (
                <p className="mt-3 text-xs text-[#8A5A2B] bg-[#F2EDE4] px-3.5 py-2.5 rounded">
                  Archival still preview shown. Full streaming video files are not hosted in the current repository.
                </p>
              )}

              <h3 id="lightbox-title" className="mt-5 font-serif text-3xl font-medium text-[#1C1917]">
                {lightboxItem.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
                {lightboxItem.description}
              </p>

              <dl className="mt-5 pt-4 border-t border-[#E5DEC9] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-[#78716C]">Location</dt>
                  <dd className="mt-0.5 font-medium text-[#1C1917]">{lightboxItem.location}</dd>
                </div>
                <div>
                  <dt className="text-[#78716C]">Contributor</dt>
                  <dd className="mt-0.5 font-medium text-[#1C1917]">{lightboxItem.contributor}</dd>
                </div>
                <div>
                  <dt className="text-[#78716C]">Archive Reference</dt>
                  <dd className="mt-0.5 font-mono text-[#1C1917]">{lightboxItem.accession}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Share Cultural Media Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-[95] bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={onCloseShare}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <div
            className="animate-fade-slide-up bg-[#FAF8F4] text-[#1C1917] w-full max-w-xl max-h-[90vh] overflow-y-auto rounded border border-[#D6CEBE] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5DEC9] flex items-center justify-between">
              <div>
                <h3 id="share-modal-title" className="font-serif text-2xl font-medium">
                  Share Cultural Media
                </h3>
                <p className="text-xs text-[#78716C]">
                  Add a photograph or field note to your local archive view
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseShare}
                className="p-2 -mr-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Close share modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitMedia} className="p-6 space-y-4">
              <div className="flex gap-1 p-1 bg-[#F2EDE4] rounded">
                <button
                  type="button"
                  onClick={() => setUploadType('photo')}
                  className={`flex-1 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                    uploadType === 'photo'
                      ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm'
                      : 'text-[#57534E]'
                  }`}
                >
                  Photograph
                </button>
                <button
                  type="button"
                  onClick={() => setUploadType('video')}
                  className={`flex-1 py-2 text-xs font-medium rounded-sm cursor-pointer transition-colors ${
                    uploadType === 'video'
                      ? 'bg-[#FAF8F4] text-[#1C1917] shadow-sm'
                      : 'text-[#57534E]'
                  }`}
                >
                  Video Entry
                </button>
              </div>

              {formError && (
                <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/8 border border-[#9E2A2B]/25 rounded px-3 py-2">
                  {formError}
                </p>
              )}

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={uploadType === 'photo' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/quicktime,video/webm'}
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 px-4 border border-dashed border-[#BFAf99] bg-[#F2EDE4]/50 hover:bg-[#F2EDE4] rounded text-center transition-colors cursor-pointer"
                >
                  <Upload className="w-5 h-5 mx-auto text-[#8A5A2B] mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#1C1917]">
                    {selectedFileName || `Click to attach a ${uploadType === 'photo' ? 'photo' : 'video'}`}
                  </p>
                  <p className="text-xs text-[#78716C] mt-1">
                    {uploadType === 'photo' ? 'JPG, PNG, or WebP (max 10 MB)' : 'MP4, MOV, or WebM (max 100 MB)'}
                  </p>
                </button>
                {previewUrl && uploadType === 'photo' && (
                  <div className="mt-3 aspect-[16/9] max-h-44 w-full overflow-hidden rounded border border-[#E5DEC9]">
                    <img src={previewUrl} alt="Preview of selected upload" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="share-title" className="block text-xs font-medium text-[#44403C] mb-1">
                    Title
                  </label>
                  <input
                    id="share-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Dawn at Patan Square"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <div>
                  <label htmlFor="share-category" className="block text-xs font-medium text-[#44403C] mb-1">
                    Category
                  </label>
                  <select
                    id="share-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  >
                    {(uploadType === 'photo' ? PHOTO_CATEGORIES : VIDEO_CATEGORIES).map((cat) => (
                      <option key={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="share-location" className="block text-xs font-medium text-[#44403C] mb-1">
                    Location
                  </label>
                  <input
                    id="share-location"
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="District or monument"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
                <div>
                  <label htmlFor="share-contributor" className="block text-xs font-medium text-[#44403C] mb-1">
                    Your Name
                  </label>
                  <input
                    id="share-contributor"
                    type="text"
                    value={contributor}
                    onChange={(e) => setContributor(e.target.value)}
                    placeholder="Credit line"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="share-desc" className="block text-xs font-medium text-[#44403C] mb-1">
                  Description &amp; Cultural Context
                </label>
                <textarea
                  id="share-desc"
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the festival, architecture, or craft documented..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D6CEBE] rounded focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <p className="text-[11px] text-[#78716C] leading-relaxed">
                Submissions are stored locally in your browser so you can preview them immediately in the archive. Remote media moderation storage is not connected in this version.
              </p>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onCloseShare}
                  className="px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-medium text-[#FAF8F4] bg-[#9E2A2B] hover:bg-[#7A1E1F] rounded transition-colors cursor-pointer"
                >
                  Add to Archive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
