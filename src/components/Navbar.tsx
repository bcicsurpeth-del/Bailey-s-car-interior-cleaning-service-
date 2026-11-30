import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Car, KeyRound, Menu, Moon, Search, Share2, Shuffle, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenShare: () => void;
  onFocusSearch: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  currentTrackLabel?: string;
  onShuffleMusic?: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

export function Navbar({
  currentPage,
  onNavigate,
  onOpenShare,
  onFocusSearch,
  musicPlaying,
  onToggleMusic,
  currentTrackLabel,
  onShuffleMusic,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { siteContent } = useSiteContent();
  const { theme, toggleTheme } = useTheme();
  const nl = siteContent.navLabels;

  const navLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: nl.home },
    { id: 'services', label: nl.services },
    { id: 'why-choose-me', label: nl.whyChooseMe },
    { id: 'car-type', label: nl.carType },
    { id: 'quiz', label: nl.quiz },
    { id: 'weather', label: nl.weather },
    { id: 'rules', label: nl.rules },
    { id: 'faq', label: nl.faq },
    { id: 'reviews', label: nl.reviews },
    { id: 'owner-login', label: nl.ownerLogin },
    { id: 'legal', label: nl.legal },
    { id: 'website-code', label: nl.websiteCode },
    { id: 'website-made-with', label: nl.websiteMadeWith },
  ];

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full overflow-x-clip bg-white/90 backdrop-blur-md border-b-2 border-sky-200/90 shadow-xs">
      {/* Colourful rainbow animated stripe */}
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 via-amber-400 to-pink-500 animate-gradient-flow"
      />
      <div className="max-w-[1440px] mx-auto px-2 sm:px-3 h-11 flex items-center justify-between gap-1 xl:gap-1.5">
        {/* Zone 1: Compact single-line wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.04, rotate: -1 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 420, damping: 16 }}
          onClick={() => handleNav('home')}
          title={siteContent.brandName}
          className="inline-flex items-center gap-1 font-display text-[10px] xl:text-[11px] font-extrabold tracking-tight text-slate-900 hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-6 h-6 xl:w-7 xl:h-7 rounded-md overflow-hidden bg-[#1b1f25] shadow-xs border border-cyan-500/40 shrink-0">
            <img src="/images/logo.png" alt="Bailey's car interior cleaning service ® Logo" className="w-full h-full object-cover" />
          </span>
          <span className="max-w-[200px] sm:max-w-[240px] lg:max-w-[165px] xl:max-w-[220px] 2xl:max-w-none truncate bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-600 bg-clip-text text-transparent">
            {siteContent.brandName}
          </span>
        </motion.button>

        {/* Zone 2: Compact single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-0 xl:gap-0.5 min-w-0" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <motion.button
                key={link.id}
                type="button"
                whileHover={{ y: -1, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                onClick={() => handleNav(link.id)}
                className={`relative px-1 xl:px-1.5 py-1 rounded-md text-[9.5px] xl:text-[10px] font-bold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-blue-800'
                    : 'text-slate-700 hover:text-blue-600 hover:bg-sky-50/70'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-sky-100 via-cyan-100 to-amber-100 border border-sky-400 -z-10 shadow-xs"
                  />
                )}
                {link.label}
              </motion.button>
            );
          })}
        </nav>

        {/* Zone 3: Theme + Search + Music + Share + Client Login + Book CTA + mobile menu toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: -1 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? 'Switch to Warm Mode'
                : theme === 'warm'
                ? 'Switch to Dark Mode'
                : 'Switch to Light Mode'
            }
            title={
              theme === 'light'
                ? 'Theme: Light (Click for Warm)'
                : theme === 'warm'
                ? 'Theme: Warm (Click for Dark)'
                : 'Theme: Dark (Click for Light)'
            }
            className="inline-flex items-center justify-center w-6 h-6 xl:w-7 xl:h-7 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-600 dark:text-sky-300 border border-slate-200 dark:border-slate-700 transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3 h-3 text-amber-400" />
            ) : theme === 'warm' ? (
              <Sparkles className="w-3 h-3 text-orange-600 animate-pulse" />
            ) : (
              <Moon className="w-3 h-3 text-indigo-700" />
            )}
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: -1 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={onFocusSearch}
            aria-label={nl.searchButton}
            title={`${nl.searchButton} (/)`}
            className="inline-flex items-center justify-center gap-1 px-1.5 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7"
          >
            <Search className="w-3 h-3 shrink-0" />
            <span className="hidden 2xl:inline">{nl.searchButton}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: 1.5 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={onToggleMusic}
            aria-label={musicPlaying ? nl.volumeOnLabel : nl.volumeOffLabel}
            aria-pressed={musicPlaying}
            title={musicPlaying ? nl.volumeOnLabel : nl.volumeOffLabel}
            className={`hidden sm:inline-flex items-center justify-center gap-1 px-1.5 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7 ${
              musicPlaying
                ? 'bg-gradient-to-r from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 text-emerald-800 border-emerald-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-300'
            }`}
          >
            {musicPlaying ? (
              <Volume2 className="w-3 h-3 shrink-0 animate-gentle-bob" />
            ) : (
              <VolumeX className="w-3 h-3 shrink-0" />
            )}
            <span className="hidden 2xl:inline">{musicPlaying ? nl.volumeOnLabel : nl.volumeOffLabel}</span>
          </motion.button>

          {onShuffleMusic && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, rotate: -5 }}
              whileTap={{ scale: 0.94 }}
              onClick={onShuffleMusic}
              title={currentTrackLabel ? `Playing: ${currentTrackLabel} (Click to Shuffle)` : 'Shuffle background music'}
              aria-label="Shuffle to next song"
              className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md bg-gradient-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 text-emerald-800 border border-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7 shadow-xs"
            >
              <Shuffle className="w-3 h-3 text-emerald-600 shrink-0" />
              <span className="max-w-[72px] truncate">{currentTrackLabel || 'Shuffle'}</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: -1.5 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={onOpenShare}
            aria-label="Share this website"
            className="hidden sm:inline-flex items-center gap-1 px-1.5 xl:px-2 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md bg-gradient-to-r from-violet-100 to-fuchsia-100 hover:from-violet-200 hover:to-fuchsia-200 text-violet-800 border border-violet-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7"
          >
            <Share2 className="w-3 h-3 shrink-0" />
            <span>{nl.shareButton}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: -1.5 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={() => handleNav('client-login')}
            aria-label={nl.clientLogin}
            className={`hidden md:inline-flex items-center gap-1 px-1.5 xl:px-2 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7 ${
              currentPage === 'client-login'
                ? 'bg-gradient-to-r from-indigo-100 via-sky-100 to-blue-100 text-indigo-900 border-indigo-400 shadow-xs'
                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
            }`}
          >
            <KeyRound className="w-3 h-3 shrink-0" />
            <span>{nl.clientLogin}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.05, rotate: 1.5, y: -1 }}
            whileTap={{ scale: 0.94, y: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 15 }}
            onClick={() => handleNav('book')}
            className={`btn-shimmer inline-flex items-center gap-1 px-1.5 xl:px-2 py-0.5 text-[9.5px] xl:text-[10.5px] font-bold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer h-6 xl:h-7 shadow-[0_2px_0_0_rgba(30,58,138,0.25)] ${
              currentPage === 'book'
                ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 border-2 border-slate-900'
                : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 border border-blue-700 animate-pulse-ring'
            }`}
          >
            <Sparkles className="w-3 h-3 animate-gentle-bob" />
            <span>{nl.bookCta}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-6 h-6 rounded-md text-slate-700 hover:bg-sky-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>

      {/* Smoothly Opening Mobile Dropdown Navigation */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: SMOOTH_EASE }}
            className="lg:hidden border-t border-sky-200 bg-white/95 backdrop-blur-md max-h-[calc(100vh-3.25rem)] overflow-y-auto"
          >
            <div className="px-4 py-2 space-y-1">
              {navLinks.map((link, idx) => {
                const isActive = currentPage === link.id;
                return (
                  <motion.button
                    key={link.id}
                    type="button"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{
                      duration: 0.26,
                      delay: idx * 0.045,
                      ease: SMOOTH_EASE,
                    }}
                    onClick={() => handleNav(link.id)}
                    className={`block w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sky-100 text-blue-700 border border-sky-300'
                        : 'text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    {link.label}
                  </motion.button>
                );
              })}
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{
                  duration: 0.26,
                  delay: (navLinks.length - 1) * 0.045,
                  ease: SMOOTH_EASE,
                }}
                onClick={() => handleNav('client-login')}
                className={`flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  currentPage === 'client-login'
                    ? 'bg-indigo-100 text-indigo-900 border-indigo-400'
                    : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border-indigo-200'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>{nl.clientLogin} (Email &amp; Phone)</span>
              </motion.button>
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{
                  duration: 0.26,
                  delay: navLinks.length * 0.045,
                  ease: SMOOTH_EASE,
                }}
                onClick={() => {
                  setMobileOpen(false);
                  onOpenShare();
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold text-blue-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
                <span>{nl.shareButton}</span>
              </motion.button>
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{
                  duration: 0.26,
                  delay: (navLinks.length + 1) * 0.045,
                  ease: SMOOTH_EASE,
                }}
                onClick={() => {
                  onToggleMusic();
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
              >
                {musicPlaying ? (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{musicPlaying ? nl.volumeOnLabel : nl.volumeOffLabel}</span>
              </motion.button>
              {onShuffleMusic && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{
                    duration: 0.26,
                    delay: (navLinks.length + 1.5) * 0.045,
                    ease: SMOOTH_EASE,
                  }}
                  onClick={onShuffleMusic}
                  className="flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                  <span>Shuffle Song{currentTrackLabel ? ` (${currentTrackLabel})` : ''}</span>
                </motion.button>
              )}
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{
                  duration: 0.26,
                  delay: (navLinks.length + 2) * 0.045,
                  ease: SMOOTH_EASE,
                }}
                onClick={() => {
                  toggleTheme();
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                ) : theme === 'warm' ? (
                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-orange-600" />
                ) : (
                  <Moon className="w-3.5 h-3.5 shrink-0 text-indigo-700" />
                )}
                <span>
                  Theme:{' '}
                  {theme === 'dark'
                    ? nl.darkModeLabel
                    : theme === 'warm'
                    ? 'Warm Mode'
                    : nl.lightModeLabel}
                </span>
              </motion.button>
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{
                  duration: 0.26,
                  delay: (navLinks.length + 3) * 0.045,
                  ease: SMOOTH_EASE,
                }}
                onClick={() => {
                  setMobileOpen(false);
                  onFocusSearch();
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-1.5 rounded-lg text-xs font-bold text-blue-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>{nl.searchButton}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
