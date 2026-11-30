import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PageId } from '../data/baileyData';
import { FaqSection } from '../components/FaqSection';
import { useSiteContent } from '../context/SiteContentContext';

interface FaqPageProps {
  onNavigate: (page: PageId) => void;
}

export function FaqPage({ onNavigate }: FaqPageProps) {
  const { siteContent } = useSiteContent();
  const h = siteContent.pageHeaders;

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
            <span>{h.faqKicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {h.faqTitleStart}{' '}
            <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              {h.faqTitleHighlight}
            </span>
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            {h.faqSubtitle}
          </p>
        </motion.div>

        <FaqSection />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 rounded-3xl p-7 sm:p-8 shadow-[0_10px_0_0_rgba(30,58,138,0.24)] flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-white animate-gradient-flow"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-white/15 animate-orbit-float"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-10 w-20 h-20 rounded-full bg-amber-300/20 animate-gentle-bob"
          />
          <div className="relative z-10">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 animate-wiggle shrink-0" />
              <span>{h.faqCtaTitle}</span>
            </h2>
            <p className="mt-1 text-sm text-sky-100">
              {h.faqCtaSubtitle}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06, rotate: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('rules')}
              className="px-4 py-3 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer"
            >
              Read {siteContent.houseRules.length} {siteContent.navLabels.rules}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07, y: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onNavigate('book')}
              className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-sky-50 text-blue-700 font-extrabold text-sm rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-[0_4px_0_0_rgba(15,23,42,0.22)] group"
            >
              <span>{siteContent.navLabels.bookCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
