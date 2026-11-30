import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { PageId } from './data/baileyData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CoolBackground } from './components/CoolBackground';
import {
  EntryFocusSection,
  UnifiedEntryModal,
  UnifiedEntryResult,
} from './components/UnifiedEntryModal';
import { IntroSplash } from './components/IntroSplash';
import { TouchEmojiBurst } from './components/TouchEmojiBurst';
import { ShareModal } from './components/ShareModal';
import { SiteSearchBar } from './components/SiteSearchBar';
import { OwnerLiveAlertsBanner } from './components/OwnerLiveAlertsBanner';
import { LiveClock } from './components/LiveClock';

import { musicEngine } from './utils/musicEngine';
import { HomePage } from './pages/HomePage';
import { useSiteContent } from './context/SiteContentContext';

const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const WhyChooseMePage = lazy(() => import('./pages/WhyChooseMePage').then((m) => ({ default: m.WhyChooseMePage })));
const GalleryPage = lazy(() => import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage })));
const RulesPage = lazy(() => import('./pages/RulesPage').then((m) => ({ default: m.RulesPage })));
const FaqPage = lazy(() => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage })));
const WeatherPage = lazy(() => import('./pages/WeatherPage').then((m) => ({ default: m.WeatherPage })));
const CarTypePage = lazy(() => import('./pages/CarTypePage').then((m) => ({ default: m.CarTypePage })));
const SelfAssessmentQuizPage = lazy(() => import('./pages/SelfAssessmentQuizPage').then((m) => ({ default: m.SelfAssessmentQuizPage })));
const BookPage = lazy(() => import('./pages/BookPage').then((m) => ({ default: m.BookPage })));
const ManageBookingPage = lazy(() => import('./pages/ManageBookingPage').then((m) => ({ default: m.ManageBookingPage })));
const ClientLoginPage = lazy(() => import('./pages/ClientLoginPage').then((m) => ({ default: m.ClientLoginPage })));
const OwnerLoginPage = lazy(() => import('./pages/OwnerLoginPage').then((m) => ({ default: m.OwnerLoginPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const WebsiteCodePage = lazy(() => import('./pages/WebsiteCodePage').then((m) => ({ default: m.WebsiteCodePage })));
const WebsiteMadeWithPage = lazy(() => import('./pages/WebsiteMadeWithPage').then((m) => ({ default: m.WebsiteMadeWithPage })));

type MotionMode = 'pending' | 'full' | 'reduced';

const VALID_PAGES: readonly PageId[] = [
  'home',
  'services',
  'why-choose-me',
  'gallery',
  'rules',
  'faq',
  'reviews',
  'weather',
  'car-type',
  'quiz',
  'book',
  'manage-booking',
  'client-login',
  'owner-login',
  'legal',
  'website-code',
  'website-made-with',
];

function getPageFromHash(): PageId {
  if (typeof window === 'undefined') return 'home';
  const rawPath = window.location.hash.replace(/^#\/?/, '').split('?')[0] as PageId;
  return VALID_PAGES.includes(rawPath) ? rawPath : 'home';
}

function getOsPrefersReduced(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const { siteContent } = useSiteContent();
  const [osPrefersReduced] = useState<boolean>(getOsPrefersReduced);
  const [currentPage, setCurrentPage] = useState<PageId>(() => getPageFromHash());
  const initialPage = getPageFromHash();
  const skipEntryGates =
    initialPage === 'manage-booking' || initialPage === 'client-login';

  const [motionMode, setMotionMode] = useState<MotionMode>(() =>
    skipEntryGates
      ? getOsPrefersReduced()
        ? 'reduced'
        : 'full'
      : 'pending',
  );
  const [introStage, setIntroStage] = useState<'playing' | 'transitioning' | 'done'>(() =>
    skipEntryGates || !siteContent.popups.introEnabled ? 'done' : 'playing',
  );
  const [entryPopupOpen, setEntryPopupOpen] = useState<boolean>(() => !skipEntryGates);
  const [entryFocusSection, setEntryFocusSection] = useState<EntryFocusSection>('account');
  const [shareOpen, setShareOpen] = useState(false);
  const [techNoticeDismissed, setTechNoticeDismissed] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [currentTrackLabel, setCurrentTrackLabel] = useState(() => musicEngine.getCurrentLabel());
  const [searchFocusSignal, setSearchFocusSignal] = useState(0);
  const hasEnteredRef = useRef(skipEntryGates);

  const isReduced = motionMode === 'reduced' || (motionMode === 'pending' && osPrefersReduced);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    // Keep automated client email sweeps active reliably across the site
    const sweep = () => {
      void fetch('/api/email/sweep').catch(() => {});
    };
    sweep();
    const intervalId = window.setInterval(sweep, 20_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const openUnifiedPopup = (section: EntryFocusSection) => {
    setIntroStage('done');
    setEntryFocusSection(section);
    setEntryPopupOpen(true);
  };

  useEffect(() => {
    const handleOpenAccountGate = () => {
      openUnifiedPopup('account');
    };
    window.addEventListener('bailey-open-account-gate', handleOpenAccountGate);
    return () => {
      window.removeEventListener('bailey-open-account-gate', handleOpenAccountGate);
    };
  }, []);

  const handleSelectMotion = (choice: 'full' | 'reduced') => {
    setMotionMode(choice);
  };

  const handleSelectVolume = (choice: 'on' | 'off') => {
    if (choice === 'on') {
      if (musicEngine.start()) {
        setMusicPlaying(true);
      }
    } else {
      musicEngine.stop();
      setMusicPlaying(false);
    }
  };

  const handleCompleteUnifiedEntry = (result: UnifiedEntryResult) => {
    setMotionMode(result.motion);
    handleSelectVolume(result.volume);
    if (siteContent.popups.techNoticeEnabled) {
      setTechNoticeDismissed(true);
    }

    if (!hasEnteredRef.current) {
      hasEnteredRef.current = true;
      setCurrentPage('home');
      if (typeof window !== 'undefined' && window.location.hash !== '#home') {
        window.location.hash = 'home';
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setEntryPopupOpen(false);
  };

  const handleToggleMusic = () => {
    if (musicPlaying) {
      musicEngine.stop();
      setMusicPlaying(false);
    } else if (musicEngine.start()) {
      setMusicPlaying(true);
    }
  };

  const handleShuffleMusic = () => {
    const nextLabel = musicEngine.shuffleToNext();
    setCurrentTrackLabel(nextLabel);
    if (!musicPlaying) {
      if (musicEngine.start()) {
        setMusicPlaying(true);
      }
    }
  };

  const handleOpenMotionGate = () => {
    openUnifiedPopup('motion');
  };

  const handleOpenVolumeGate = () => {
    openUnifiedPopup('volume');
  };

  const navigate = (page: PageId) => {
    if (window.location.hash !== `#${page}`) {
      window.location.hash = page;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: isReduced ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPage(getPageFromHash());
      window.scrollTo({ top: 0, behavior: isReduced ? 'auto' : 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isReduced]);

  useEffect(() => {
    if (!musicPlaying) return;
    const resumeAudio = () => musicEngine.ensureResumed();
    window.addEventListener('pointerdown', resumeAudio, { passive: true });
    window.addEventListener('keydown', resumeAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', resumeAudio);
      window.removeEventListener('keydown', resumeAudio);
    };
  }, [musicPlaying]);

  useEffect(() => {
    musicEngine.preload();
    const unsubscribe = musicEngine.onTrackChange((label) => {
      setCurrentTrackLabel(label);
    });
    return () => {
      unsubscribe();
      musicEngine.stop();
    };
  }, []);

  useEffect(() => {
    const brand = siteContent.brandName;
    const pt = siteContent.pageTitles;
    const titles: Record<PageId, string> = {
      home: `${siteContent.businessFullName} — ${siteContent.heroBadgeLocation}`,
      services: `${pt.services} — ${brand}`,
      'why-choose-me': `${pt.whyChooseMe} — ${brand}`,
      gallery: `${pt.gallery} — ${brand}`,
      rules: `${pt.rules} — ${brand}`,
      faq: `${pt.faq} — ${brand}`,
      reviews: `${pt.reviews} — ${brand}`,
      weather: `${pt.weather} — ${brand}`,
      'car-type': `${pt.carType} — ${brand}`,
      quiz: `${pt.quiz} — ${brand}`,
      book: `${pt.book} — ${brand}`,
      'manage-booking': `${pt.manageBooking} — ${brand}`,
      'client-login': `${pt.clientLogin} — ${brand}`,
      'owner-login': `${pt.ownerLogin} — ${brand}`,
      legal: `${pt.legal} — ${brand}`,
      'website-code': `${pt.websiteCode} — ${brand}`,
      'website-made-with': `${pt.websiteMadeWith} — ${brand}`,
    };
    document.title = titles[currentPage];
  }, [currentPage, siteContent.brandName, siteContent.businessFullName, siteContent.heroBadgeLocation, siteContent.pageTitles]);

  return (
    <MotionConfig reducedMotion={motionMode === 'full' ? 'never' : 'always'}>
      <div
        className={`relative min-h-screen w-full overflow-x-clip flex flex-col text-slate-800 ${
          isReduced ? 'reduced-motion' : ''
        }`}
      >
        <CoolBackground reducedMotion={isReduced} />
        <TouchEmojiBurst enabled={motionMode === 'full'} />

        {introStage !== 'done' && (
          <IntroSplash
            osPrefersReduced={osPrefersReduced}
            onStartTransition={() => setIntroStage('transitioning')}
            onComplete={() => setIntroStage('done')}
          />
        )}

        {introStage !== 'playing' && entryPopupOpen && (
          <UnifiedEntryModal
            osPrefersReduced={osPrefersReduced}
            motionMode={motionMode}
            musicPlaying={musicPlaying}
            showTechNotice={
              siteContent.popups.techNoticeEnabled &&
              !techNoticeDismissed &&
              currentPage !== 'owner-login'
            }
            onDismissTechNotice={() => setTechNoticeDismissed(true)}
            onChangeMotion={handleSelectMotion}
            onChangeVolume={handleSelectVolume}
            onComplete={handleCompleteUnifiedEntry}
            canDismiss={hasEnteredRef.current}
            onDismiss={() => setEntryPopupOpen(false)}
            focusSection={entryFocusSection}
          />
        )}

        <ShareModal isOpen={shareOpen} onClose={() => setShareOpen(false)} />

        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          onOpenShare={() => setShareOpen(true)}
          onFocusSearch={() => setSearchFocusSignal((n) => n + 1)}
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
          currentTrackLabel={currentTrackLabel}
          onShuffleMusic={handleShuffleMusic}
        />

        {!isReduced && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollYProgress }}
            className="fixed top-0 left-0 right-0 h-1 z-50 origin-left bg-gradient-to-r from-blue-600 via-cyan-400 via-emerald-400 via-amber-400 to-fuchsia-500 pointer-events-none"
          />
        )}

        <main className="flex-1 w-full overflow-x-clip">
          {siteContent.announcementBanner.enabled && (
            <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white border-b border-indigo-400/50">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {siteContent.announcementBanner.badgeText && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-300 text-slate-950 text-[11px] font-extrabold uppercase tracking-wide shrink-0">
                      {siteContent.announcementBanner.badgeText}
                    </span>
                  )}
                  <span className="font-semibold text-white">
                    {siteContent.announcementBanner.text}
                  </span>
                </div>
                {siteContent.announcementBanner.linkText && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = VALID_PAGES.includes(
                        siteContent.announcementBanner.linkPage as PageId,
                      )
                        ? (siteContent.announcementBanner.linkPage as PageId)
                        : 'book';
                      navigate(target);
                    }}
                    className="px-3 py-1 rounded-lg bg-white text-blue-700 hover:bg-sky-50 font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                  >
                    {siteContent.announcementBanner.linkText} →
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="max-w-5xl mx-auto px-5 sm:px-6 pt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-500">
              {siteContent.businessFullName} · {siteContent.heroBadgeLocation}
            </p>
            <LiveClock variant="banner" />
          </div>
          <SiteSearchBar
            onNavigate={navigate}
            focusTrigger={searchFocusSignal}
          />
          <Suspense
            fallback={
              <div className="max-w-5xl mx-auto px-5 sm:px-6 py-16 text-center text-sm font-semibold text-slate-500">
                {siteContent.popups.loadingPageText}
              </div>
            }
          >
            <motion.div
              key={currentPage}
              initial={isReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: 'easeOut' }}
            >
              {currentPage === 'home' && <HomePage onNavigate={navigate} />}
              {currentPage === 'services' && <ServicesPage onNavigate={navigate} />}
              {currentPage === 'why-choose-me' && <WhyChooseMePage onNavigate={navigate} />}
              {currentPage === 'gallery' && <GalleryPage onNavigate={navigate} />}
              {currentPage === 'rules' && <RulesPage onNavigate={navigate} />}
              {currentPage === 'faq' && <FaqPage onNavigate={navigate} />}
              {currentPage === 'reviews' && <ReviewsPage onNavigate={navigate} />}
              {currentPage === 'weather' && <WeatherPage onNavigate={navigate} />}
              {currentPage === 'car-type' && <CarTypePage onNavigate={navigate} />}
              {currentPage === 'quiz' && <SelfAssessmentQuizPage onNavigate={navigate} />}
              {currentPage === 'book' && <BookPage />}
              {currentPage === 'manage-booking' && <ManageBookingPage onNavigate={navigate} />}
              {currentPage === 'client-login' && <ClientLoginPage onNavigate={navigate} />}
              {currentPage === 'owner-login' && <OwnerLoginPage />}
              {currentPage === 'legal' && <LegalPage />}
              {currentPage === 'website-code' && <WebsiteCodePage />}
              {currentPage === 'website-made-with' && <WebsiteMadeWithPage onNavigate={navigate} />}
            </motion.div>
          </Suspense>
        </main>

        <Footer
          onNavigate={navigate}
          motionMode={isReduced ? 'reduced' : 'full'}
          onOpenMotionGate={handleOpenMotionGate}
          onOpenVolumeGate={handleOpenVolumeGate}
          onOpenAccountGate={() => openUnifiedPopup('account')}
          onOpenShare={() => setShareOpen(true)}
          musicPlaying={musicPlaying}
          onToggleMusic={handleToggleMusic}
        />

        <OwnerLiveAlertsBanner onNavigate={navigate} />
      </div>
    </MotionConfig>
  );
}
