import { motion } from 'motion/react';
import {
  Eye,
  Mail,
  MessageCircle,
  Moon,
  Share2,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { useTheme } from '../context/ThemeContext';
import { LiveClock } from './LiveClock';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  motionMode: 'full' | 'reduced';
  onOpenMotionGate: () => void;
  onOpenVolumeGate?: () => void;
  onOpenAccountGate?: () => void;
  onOpenShare: () => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
}

export function Footer({
  onNavigate,
  motionMode,
  onOpenMotionGate,
  onOpenVolumeGate,
  onOpenAccountGate,
  onOpenShare,
  musicPlaying,
  onToggleMusic,
}: FooterProps) {
  const { siteContent } = useSiteContent();
  const { theme, setTheme } = useTheme();
  const { contact, packages, streets } = siteContent;
  const priceLabel = packages.map((p) => `£${p.priceGBP}`).join(' & ');
  const streetShortSummary = streets.map((s) => s.shortName || s.name).join(' · ');

  return (
    <footer className="relative bg-gradient-to-b from-white/95 to-sky-50/90 dark:from-slate-900/95 dark:to-slate-950/95 backdrop-blur-sm border-t-2 border-sky-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 overflow-hidden">
      <div
        aria-hidden="true"
        className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-cyan-400 via-emerald-400 via-amber-400 to-fuchsia-500 animate-gradient-flow"
      />
      <div className="max-w-5xl mx-auto px-5 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          >
            <p className="font-display text-lg font-extrabold bg-gradient-to-r from-blue-700 via-indigo-700 to-cyan-600 bg-clip-text text-transparent">
              {siteContent.businessFullName}
            </p>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {siteContent.footerDescription}
            </p>
          </motion.div>

          <div>
            <p className="text-sm font-semibold text-slate-900 mb-3">
              {siteContent.popups.footerPagesHeading}
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.services} ({priceLabel})
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('why-choose-me')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.whyChooseMe}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.gallery}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('rules')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.rules} {siteContent.navLabels.footerRulesSuffix}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('faq')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.faq}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.reviews}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('car-type')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.carType}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.quiz}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('weather')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.weather}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.bookCta}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('client-login')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.clientLogin}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('owner-login')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.ownerLogin}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('legal')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.legal}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('website-code')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.websiteCode}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('website-made-with')}
                  className="hover:text-blue-600 transition-colors cursor-pointer"
                >
                  {siteContent.navLabels.websiteMadeWith}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900 mb-3">
              {siteContent.popups.footerContactHeading}
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 hover:text-blue-600 transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={contact.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-blue-600 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{siteContent.popups.footerTelegramPrefix} {contact.telegramHandle}</span>
                </a>
              </li>
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500"
        >
          <p>{siteContent.footerTagline}</p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <LiveClock variant="compact" />
            <span>{streetShortSummary}</span>

            {/* Light / Dark Theme Selector */}
            <div
              role="radiogroup"
              aria-label="Website theme"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              <button
                type="button"
                role="radio"
                aria-checked={theme === 'light'}
                onClick={() => setTheme('light')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-amber-600 shadow-2xs border border-amber-200'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5 shrink-0" />
                <span>{siteContent.navLabels.lightModeLabel}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={theme === 'dark'}
                onClick={() => setTheme('dark')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-sky-300 shadow-2xs border border-sky-500/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" />
                <span>{siteContent.navLabels.darkModeLabel}</span>
              </button>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onOpenVolumeGate ?? onToggleMusic}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:text-blue-700 cursor-pointer"
            >
              {musicPlaying ? (
                <Volume2 className="w-3.5 h-3.5 animate-gentle-bob" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>
                {musicPlaying ? siteContent.navLabels.volumeOnLabel : siteContent.navLabels.volumeOffLabel}
              </span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:text-blue-700 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{siteContent.navLabels.footerShareLabel}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={onOpenMotionGate}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:text-blue-700 cursor-pointer"
            >
              {motionMode === 'reduced' ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
              )}
              <span>
                Motion: {motionMode === 'reduced' ? 'Reduced (Calm)' : 'Full'} · Change
              </span>
            </motion.button>
            {onOpenAccountGate && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={onOpenAccountGate}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-sky-400 hover:text-blue-700 cursor-pointer"
              >
                <span>Welcome &amp; Account Setup</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
