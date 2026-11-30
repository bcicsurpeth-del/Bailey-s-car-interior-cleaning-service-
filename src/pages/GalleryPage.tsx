import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { PageId } from '../data/baileyData';
import { BeforeAfterGallery } from '../components/BeforeAfterGallery';
import { useSiteContent } from '../context/SiteContentContext';

interface GalleryPageProps {
  onNavigate: (page: PageId) => void;
}

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const { siteContent } = useSiteContent();
  const streetNames = siteContent.streets.map((s) => s.name).join(', ');

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
            <span>{siteContent.pageHeaders.galleryKicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.gallerySectionTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {siteContent.gallerySectionSubtitle}
          </p>
        </motion.div>

        <BeforeAfterGallery />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 rounded-3xl p-7 sm:p-8 shadow-[0_10px_0_0_rgba(14,165,233,0.24)] flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-white animate-gradient-flow"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-6 w-28 h-28 rounded-full bg-white/15 animate-orbit-float"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-12 w-20 h-20 rounded-full bg-amber-300/20 animate-gentle-bob"
          />
          <div className="relative z-10">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 animate-wiggle shrink-0" />
              <span>{siteContent.galleryCalloutTitle || 'Want your car looking like this?'}</span>
            </h2>
            <p className="mt-1 text-sm text-sky-100">
              {siteContent.galleryCalloutSubtitle || `Available exclusively on ${streetNames} (cars up to 5 seats).`}
            </p>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onNavigate('book')}
            className="btn-shimmer relative z-10 inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-sky-50 text-blue-700 font-extrabold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(15,23,42,0.22)] group"
          >
            <span>{siteContent.navLabels.bookCta}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
