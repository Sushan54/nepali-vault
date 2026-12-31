import { useCallback, useEffect, useState } from 'react';
import { HERITAGE_SITES, MEDIA_ARCHIVE, TRAVEL_PACKAGES } from './data/heritageData';
import type { CommunityProfile, HeritageSite } from './types/heritage';
import { loadCommunityProfile } from './lib/storage';
import { ToastProvider } from './components/Toast';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HeritageCatalog } from './components/HeritageCatalog';
import { InteractiveMap } from './components/InteractiveMap';
import { PackagesSection } from './components/PackagesSection';
import { MediaArchive } from './components/MediaArchive';
import { PillarsSection } from './components/PillarsSection';
import { CommunityModal } from './components/CommunityModal';
import { CulturalAssistant } from './components/CulturalAssistant';
import { Footer } from './components/Footer';

function VaultApp() {
  const [focusedSite, setFocusedSite] = useState<HeritageSite | null>(null);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [communityTab, setCommunityTab] = useState<'profile' | 'guide'>('profile');
  const [communityContext, setCommunityContext] = useState<string | undefined>(undefined);
  const [savedProfile, setSavedProfile] = useState<CommunityProfile | null>(null);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    setSavedProfile(loadCommunityProfile());
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleLocateOnMap = useCallback(
    (site: HeritageSite) => {
      setFocusedSite(site);
      scrollToSection('map');
    },
    [scrollToSection]
  );

  const handleOpenCommunity = useCallback((tab: 'profile' | 'guide' = 'profile', context?: string) => {
    setCommunityTab(tab);
    setCommunityContext(context);
    setCommunityOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1C1917]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[130] focus:px-4 focus:py-2 focus:bg-[#9E2A2B] focus:text-[#FAF8F4] focus:rounded"
      >
        Skip to main content
      </a>

      <Navbar
        onOpenCommunity={() => handleOpenCommunity('profile')}
        hasSavedProfile={Boolean(savedProfile)}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          onOpenShare={() => setShareOpen(true)}
          onScrollTo={scrollToSection}
        />

        <HeritageCatalog
          sites={HERITAGE_SITES}
          onLocateOnMap={handleLocateOnMap}
          onRequestGuide={(siteName) => handleOpenCommunity('guide', siteName)}
        />

        <InteractiveMap
          sites={HERITAGE_SITES}
          focusedSite={focusedSite}
          onFocusHandled={() => setFocusedSite(null)}
        />

        <PackagesSection
          packages={TRAVEL_PACKAGES}
          onRequestGuide={(context) => handleOpenCommunity('profile', context)}
        />

        <MediaArchive
          baseItems={MEDIA_ARCHIVE}
          shareModalOpen={shareOpen}
          onOpenShare={() => setShareOpen(true)}
          onCloseShare={() => setShareOpen(false)}
        />

        <PillarsSection
          onOpenCommunity={() => handleOpenCommunity('profile')}
          onOpenShare={() => setShareOpen(true)}
          onScrollTo={scrollToSection}
        />
      </main>

      <Footer
        onOpenCommunity={() => handleOpenCommunity('profile')}
        onOpenShare={() => setShareOpen(true)}
      />

      <CommunityModal
        open={communityOpen}
        initialTab={communityTab}
        initialContext={communityContext}
        savedProfile={savedProfile}
        onClose={() => setCommunityOpen(false)}
        onSaved={(profile) => setSavedProfile(profile)}
      />

      <CulturalAssistant />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <VaultApp />
    </ToastProvider>
  );
}
