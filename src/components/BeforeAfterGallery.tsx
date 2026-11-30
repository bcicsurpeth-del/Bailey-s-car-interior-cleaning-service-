import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Columns2, MoveHorizontal } from 'lucide-react';
import beforeFrontImg from '../assets/images/before_front_cabin_1794749120624.jpg';
import afterFrontImg from '../assets/images/hero_car_interior_1794748844326.jpg';
import beforeRearImg from '../assets/images/before_rear_seats_1794749121254.jpg';
import afterRearImg from '../assets/images/upholstery_detail_clean_1794748844985.jpg';
import beforeDashImg from '../assets/images/before_dashboard_vents_1794749121188.jpg';
import afterDashImg from '../assets/images/dashboard_care_detail_1794748846050.jpg';
import { ResilientImage } from './ResilientImage';
import { useSiteContent } from '../context/SiteContentContext';

export interface GalleryPair {
  id: string;
  label: string;
  title: string;
  beforeImg: string;
  afterImg: string;
  beforeAlt: string;
  afterAlt: string;
  durationTag?: string;
}

const BUILTIN_IMAGES: Record<string, { before: string; after: string }> = {
  'front-cabin': { before: beforeFrontImg, after: afterFrontImg },
  'rear-seats': { before: beforeRearImg, after: afterRearImg },
  'dashboard-vents': { before: beforeDashImg, after: afterDashImg },
};

export function BeforeAfterGallery() {
  const { siteContent } = useSiteContent();

  const pairs: GalleryPair[] = useMemo(() => {
    const showcases = siteContent.galleryShowcases || [];
    return showcases.map((item, idx) => {
      const builtin =
        BUILTIN_IMAGES[item.id] ??
        (idx === 0
          ? BUILTIN_IMAGES['front-cabin']
          : idx === 1
          ? BUILTIN_IMAGES['rear-seats']
          : BUILTIN_IMAGES['dashboard-vents']);
      return {
        id: item.id,
        label: item.label,
        title: item.title,
        beforeImg: item.beforeImageUrl?.trim() || builtin.before,
        afterImg: item.afterImageUrl?.trim() || builtin.after,
        beforeAlt: item.beforeAlt,
        afterAlt: item.afterAlt,
        durationTag: item.durationTag,
      };
    });
  }, [siteContent.galleryShowcases]);

  const [selectedPairId, setSelectedPairId] = useState<string>(() => pairs[0]?.id || 'front-cabin');
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [sliderPos, setSliderPos] = useState<number>(50);

  useEffect(() => {
    if (pairs.length > 0 && !pairs.some((p) => p.id === selectedPairId)) {
      setSelectedPairId(pairs[0].id);
    }
  }, [pairs, selectedPairId]);

  const activePair =
    pairs.find((p) => p.id === selectedPairId) ?? pairs[0];

  const handleSelectPair = (id: string) => {
    setSelectedPairId(id);
    setSliderPos(50);
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white/95 backdrop-blur-sm border-2 border-cyan-300 p-5 sm:p-8 shadow-[0_8px_0_0_rgba(6,182,212,0.16)]">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow"
      />
      {/* Playful Tabs & View Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 pt-1 border-b border-cyan-100">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose car area">
          {pairs.map((pair) => {
            const isSelected = pair.id === activePair.id;
            return (
              <motion.button
                key={pair.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelectPair(pair.id)}
                className={`relative px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-white'
                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="gallery-tab-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 -z-0"
                  />
                )}
                <span className="relative z-10">{pair.label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-sky-50 border border-sky-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('slider')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'slider'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MoveHorizontal className="w-3.5 h-3.5" />
            <span>{siteContent.popups.gallerySliderLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'side-by-side'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>{siteContent.popups.gallerySideBySideLabel}</span>
          </button>
        </div>
      </div>

      {/* Photo Comparison Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activePair.id}-${viewMode}`}
          initial={{ opacity: 0, y: 12, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.985 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="mt-5"
        >
        {viewMode === 'slider' ? (
          <div className="space-y-3">
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden border-2 border-slate-200 select-none bg-slate-900">
              <ResilientImage
                src={activePair.afterImg}
                alt={activePair.afterAlt}
                className="w-full h-full object-cover"
                caption={activePair.title}
              />

              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <ResilientImage
                  src={activePair.beforeImg}
                  alt={activePair.beforeAlt}
                  className="w-full h-full object-cover"
                  caption={activePair.title}
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-1 bg-white shadow-lg pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-amber-300/45 animate-pulse-ring pointer-events-none" />
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-amber-300 text-slate-950 shadow-lg border-2 border-slate-900 flex items-center justify-center animate-gentle-bob">
                  <MoveHorizontal className="w-5 h-5" />
                </div>
              </div>

              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white text-xs font-bold pointer-events-none"
              >
                {siteContent.popups.galleryBeforeLabel}
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold pointer-events-none"
              >
                {siteContent.popups.galleryAfterLabel}
              </motion.span>

              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label={`Compare before and after for ${activePair.title}`}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <p className="font-medium">{siteContent.popups.galleryDragHint}</p>
              <div className="flex items-center gap-1.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSliderPos(92)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  {siteContent.popups.galleryBeforeLabel}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSliderPos(50)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Split
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setSliderPos(8)}
                  className="btn-shimmer px-2.5 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold cursor-pointer"
                >
                  {siteContent.popups.galleryAfterLabel}
                </motion.button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02, y: -3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="relative rounded-2xl overflow-hidden border-2 border-slate-200 aspect-[4/3] group"
            >
              <ResilientImage
                src={activePair.beforeImg}
                alt={activePair.beforeAlt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                caption="Before cleaning"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white text-xs font-bold">
                {siteContent.popups.galleryBeforeLabel}
              </span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02, y: -3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.05 }}
              className="relative rounded-2xl overflow-hidden border-2 border-blue-400 aspect-[4/3] group"
            >
              <ResilientImage
                src={activePair.afterImg}
                alt={activePair.afterAlt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                caption="After cleaning"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold">
                {siteContent.popups.galleryAfterLabel}
              </span>
            </motion.div>
          </div>
        )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
