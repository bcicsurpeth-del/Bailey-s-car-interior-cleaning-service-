import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Leaf, Snowflake, Sprout, Sun } from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import type { SeasonalTipItem } from '../utils/siteContent';

interface SeasonalCarCareSectionProps {
  onNavigate: (page: PageId) => void;
}

type SeasonId = SeasonalTipItem['id'];

function detectCurrentSeason(): SeasonId {
  const month = new Date().getMonth(); // 0 = Jan ... 11 = Dec
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

const SEASON_VISUALS: Record<
  SeasonId,
  {
    icon: typeof Sprout;
    activeBorder: string;
    idleBorder: string;
    cardSurface: string;
    iconBg: string;
    tabActive: string;
    accentText: string;
    topBar: string;
  }
> = {
  spring: {
    icon: Sprout,
    activeBorder: 'border-emerald-500 shadow-[0_8px_0_0_rgba(16,185,129,0.2)]',
    idleBorder: 'border-emerald-200 hover:border-emerald-400',
    cardSurface: 'bg-gradient-to-br from-white via-emerald-50/70 to-teal-50/70',
    iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white',
    tabActive: 'bg-emerald-600 text-white shadow-xs',
    accentText: 'text-emerald-700',
    topBar: 'from-emerald-500 to-teal-400',
  },
  summer: {
    icon: Sun,
    activeBorder: 'border-amber-500 shadow-[0_8px_0_0_rgba(245,158,11,0.22)]',
    idleBorder: 'border-amber-200 hover:border-amber-400',
    cardSurface: 'bg-gradient-to-br from-white via-amber-50/70 to-yellow-50/70',
    iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white',
    tabActive: 'bg-amber-500 text-slate-950 shadow-xs',
    accentText: 'text-amber-800',
    topBar: 'from-amber-400 to-orange-400',
  },
  autumn: {
    icon: Leaf,
    activeBorder: 'border-rose-500 shadow-[0_8px_0_0_rgba(244,63,94,0.2)]',
    idleBorder: 'border-rose-200 hover:border-rose-400',
    cardSurface: 'bg-gradient-to-br from-white via-rose-50/60 to-amber-50/60',
    iconBg: 'bg-gradient-to-br from-rose-500 to-orange-500 text-white',
    tabActive: 'bg-rose-600 text-white shadow-xs',
    accentText: 'text-rose-700',
    topBar: 'from-rose-500 to-amber-400',
  },
  winter: {
    icon: Snowflake,
    activeBorder: 'border-blue-500 shadow-[0_8px_0_0_rgba(37,99,235,0.2)]',
    idleBorder: 'border-sky-200 hover:border-sky-400',
    cardSurface: 'bg-gradient-to-br from-white via-sky-50/75 to-indigo-50/65',
    iconBg: 'bg-gradient-to-br from-blue-600 to-cyan-500 text-white',
    tabActive: 'bg-blue-600 text-white shadow-xs',
    accentText: 'text-blue-700',
    topBar: 'from-blue-600 to-cyan-400',
  },
};

export function SeasonalCarCareSection({ onNavigate }: SeasonalCarCareSectionProps) {
  const { siteContent } = useSiteContent();
  const { seasonalCare, packages } = siteContent;
  const currentSeasonId = detectCurrentSeason();
  const [selectedSeason, setSelectedSeason] = useState<SeasonId>(currentSeasonId);

  if (!seasonalCare.enabled || seasonalCare.tips.length === 0) {
    return null;
  }

  const activeTip =
    seasonalCare.tips.find((t) => t.id === selectedSeason) ?? seasonalCare.tips[0];
  const activeVisual = SEASON_VISUALS[activeTip.id];
  const ActiveIcon = activeVisual.icon;
  const matchedPackage =
    packages.find((p) => p.id === activeTip.recommendedPackageId) ?? packages[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      aria-labelledby="seasonal-car-care-heading"
      className="max-w-5xl mx-auto px-5 sm:px-6 pb-16"
    >
      {/* Header & Interactive Season Segmented Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            {seasonalCare.kicker}
          </p>
          <h2
            id="seasonal-car-care-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900 text-balance"
          >
            {seasonalCare.sectionTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {seasonalCare.sectionSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter seasonal car care tips"
          className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 shrink-0 self-start lg:self-end"
        >
          {seasonalCare.tips.map((tip) => {
            const visual = SEASON_VISUALS[tip.id];
            const Icon = visual.icon;
            const isActive = tip.id === activeTip.id;
            return (
              <button
                key={tip.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSeason(tip.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? visual.tabActive
                    : 'text-slate-700 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tip.seasonName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* All 4 Seasonal Tip Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {seasonalCare.tips.map((tip) => {
          const visual = SEASON_VISUALS[tip.id];
          const Icon = visual.icon;
          const isSelected = tip.id === activeTip.id;
          const isNow = tip.id === currentSeasonId;

          return (
            <button
              key={tip.id}
              type="button"
              onClick={() => setSelectedSeason(tip.id)}
              className={`relative overflow-hidden text-left rounded-3xl p-5 border-2 transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                visual.cardSurface
              } ${isSelected ? `${visual.activeBorder} -translate-y-1` : visual.idleBorder}`}
            >
              <div
                aria-hidden="true"
                className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${visual.topBar}`}
              />

              <div className="pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${visual.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                    {tip.seasonName} · {tip.monthsLabel}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display text-lg font-extrabold text-slate-900 leading-snug">
                  {tip.tipTitle}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {tip.tipSummary}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between gap-2 text-xs">
                <span className={`font-bold ${visual.accentText}`}>
                  {isNow ? 'This season' : isSelected ? 'Selected tip' : 'Read habit'}
                </span>
                <span className="font-mono font-bold text-slate-500 tabular-nums">
                  {tip.recommendedPackageId === '180' ? '£15' : '£10'} clean
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Focused Season Action Bar (Single-Elevation, Clean Hairline Separation) */}
      <div className="mt-5 rounded-3xl bg-white/95 backdrop-blur-sm border-2 border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 min-w-0">
          <span
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${activeVisual.iconBg}`}
          >
            <ActiveIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">
              {activeTip.seasonName} Driveway Habit · {activeTip.monthsLabel}
              {activeTip.id === currentSeasonId ? ' · Current UK Season' : ''}
            </p>
            <p className="mt-1 font-display text-base sm:text-lg font-extrabold text-slate-900 flex items-start gap-2">
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${activeVisual.accentText}`} />
              <span>{activeTip.quickAction}</span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Best match:{' '}
              <span className="font-bold text-slate-900">
                {matchedPackage.name} (£{matchedPackage.priceGBP} online ·{' '}
                {matchedPackage.durationMinutes} mins)
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="px-4 py-2.5 rounded-xl border-2 border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Take Clean Quiz
          </button>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-[0_3px_0_0_rgba(30,58,138,0.28)] group"
          >
            <span>{seasonalCare.ctaButtonText}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
