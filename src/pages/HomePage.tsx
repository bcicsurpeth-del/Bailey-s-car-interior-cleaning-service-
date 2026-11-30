import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { ResilientImage } from '../components/ResilientImage';
import { BeforeAfterGallery } from '../components/BeforeAfterGallery';
import { SeasonalCarCareSection } from '../components/SeasonalCarCareSection';
import { LoyaltyCardWidget } from '../components/LoyaltyCardWidget';
import { LoyaltySummaryModal } from '../components/LoyaltySummaryModal';
import {
  calculateLoyaltySummary,
  isOwnerLoyaltyPreviewActive,
  LoyaltySummaryStats,
} from '../utils/loyalty';
import heroCarImg from '../assets/images/hero_car_interior_1794748844326.jpg';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const PROMISE_CARD_STYLES = [
  {
    bg: 'velvet-card border-amber-400/50 dark:border-amber-500/40',
    accent: 'text-amber-600 dark:text-amber-400',
    tilt: -1,
  },
  {
    bg: 'velvet-card border-emerald-400/50 dark:border-emerald-500/40',
    accent: 'text-emerald-600 dark:text-emerald-400',
    tilt: 1,
  },
  {
    bg: 'velvet-card border-teal-400/50 dark:border-teal-500/40',
    accent: 'text-teal-600 dark:text-teal-400',
    tilt: -0.8,
  },
  {
    bg: 'velvet-card border-violet-400/50 dark:border-violet-500/40',
    accent: 'text-violet-600 dark:text-violet-400',
    tilt: 0.8,
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const { siteContent } = useSiteContent();
  const [sparklePop, setSparklePop] = useState(0);
  const basicGBP = siteContent.packages[0]?.priceGBP ?? 10;
  const deepGBP = siteContent.packages[1]?.priceGBP ?? 15;
  const [loyaltySummary, setLoyaltySummary] = useState<LoyaltySummaryStats>(() =>
    calculateLoyaltySummary([], {
      basicGBP,
      deepGBP,
      isOwnerPreview: isOwnerLoyaltyPreviewActive(),
    }),
  );
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [summaryTrigger, setSummaryTrigger] = useState<{
    email: string;
    phone: string;
    nonce: number;
  } | null>(null);
  const [modalLookupLoading, setModalLookupLoading] = useState(false);
  const [modalLookupError, setModalLookupError] = useState('');

  const handleModalLookupAccount = async (email: string, phone: string) => {
    const clean = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    if (!clean || !clean.includes('@')) {
      setModalLookupError('Please enter a valid booking email address.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      setModalLookupError('Please enter the phone number from your booking.');
      return;
    }
    setModalLookupLoading(true);
    setModalLookupError('');
    setSummaryTrigger({ email: clean, phone: cleanPhone, nonce: Date.now() });
  };

  const promiseCards = siteContent.promiseCards.map((card, idx) => {
    const style = PROMISE_CARD_STYLES[idx % PROMISE_CARD_STYLES.length];
    const hideBookingCount =
      card.useLiveBookingsCount ||
      (card.id === 'booked' && (/booked/i.test(card.label) || /cars?/i.test(card.value)));
    return {
      ...card,
      displayValue: hideBookingCount ? 'In-App Pay' : card.value,
      label: hideBookingCount ? 'Pay securely in-app' : card.label,
      ...style,
    };
  });

  return (
    <div className="text-slate-800">
      {/* Bouncy Playful Hero Section */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            whileHover={{ y: -4 }}
            className="lg:col-span-6 bg-white/95 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-7 sm:p-9 shadow-[0_10px_0_0_rgba(37,99,235,0.18)] flex flex-col justify-between relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow"
            />
            <div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-sm font-bold text-blue-700 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-amber-300 to-orange-400 text-slate-900 shadow-xs animate-wiggle">
                    <Car className="w-4 h-4" />
                  </span>
                  <span>{siteContent.heroBadgeLocation}</span>
                </p>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.22, rotate: 18 }}
                  whileTap={{ scale: 0.85, rotate: -15 }}
                  onClick={() => setSparklePop((n) => n + 1)}
                  aria-label="Sparkle bounce"
                  className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-sky-100 to-fuchsia-100 hover:from-amber-200 hover:to-pink-200 text-blue-600 flex items-center justify-center cursor-pointer transition-colors shrink-0 border border-sky-200"
                  title={siteContent.popups.homeHeroSparkleTitle}
                >
                  {sparklePop > 0 && (
                    <motion.span
                      key={`ring-${sparklePop}`}
                      initial={{ scale: 0.6, opacity: 0.8 }}
                      animate={{ scale: 2.1, opacity: 0 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl border-2 border-amber-400 pointer-events-none"
                    />
                  )}
                  <motion.span
                    key={sparklePop}
                    initial={{ scale: 0.4, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 14 }}
                  >
                    <Sparkles className="w-5 h-5 text-amber-500" />
                  </motion.span>
                </motion.button>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {siteContent.heroHeadlineStart}{' '}
                <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                  {siteContent.heroHeadlineHighlight}
                </span>{' '}
                {siteContent.heroHeadlineEnd}
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                {siteContent.heroIntro1}
              </p>
              <p className="mt-3 text-base text-slate-600 leading-relaxed font-medium">
                {siteContent.heroIntro2}
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-sky-100 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.07, rotate: -1, y: -2 }}
                whileTap={{ scale: 0.94, y: 2 }}
                transition={{ type: 'spring', stiffness: 420, damping: 15 }}
                onClick={() => onNavigate('book')}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.3)] group"
              >
                <span>{siteContent.navLabels.homeHeroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.06, y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                onClick={() => onNavigate('car-type')}
                className="px-4 py-3 bg-gradient-to-r from-violet-100 to-fuchsia-100 hover:from-violet-200 hover:to-fuchsia-200 text-violet-900 border-2 border-violet-300 font-bold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                {siteContent.navLabels.homeHeroCarTypeCta}
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.06, y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                onClick={() => onNavigate('services')}
                className="px-4 py-3 bg-gradient-to-r from-amber-300 to-yellow-400 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(180,83,9,0.25)]"
              >
                {siteContent.navLabels.homeHeroServicesCta}
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: 1 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.08 }}
            whileHover={{ scale: 1.025, rotate: 0.85, y: -4 }}
            className="relative lg:col-span-6 rounded-3xl overflow-hidden border-2 border-cyan-300 shadow-[0_10px_0_0_rgba(6,182,212,0.2)] min-h-[260px] lg:min-h-[380px] group"
          >
            <ResilientImage
              src={heroCarImg}
              alt={siteContent.popups.homeHeroImageAlt}
              className="w-full h-full lg:h-full object-cover transition-transform duration-700 group-hover:scale-105"
              caption={siteContent.popups.homeHeroImageCaption}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-4 w-9 h-9 rounded-2xl bg-white/85 backdrop-blur-xs border border-cyan-200 flex items-center justify-center shadow-sm animate-twinkle"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
            </span>
          </motion.div>
        </div>

        {/* Fun Bouncy Promise Cards */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 0.14 }}
          className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4"
        >
          {promiseCards.map((item, idx) => (
            <motion.div
              key={item.id || item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.16 + idx * 0.05 }}
              whileHover={{ y: -7, scale: 1.04, rotate: item.tilt }}
              whileTap={{ scale: 0.96 }}
              className={`border-2 rounded-2xl px-4 py-4 cursor-default ${item.bg}`}
            >
              <p className={`font-mono text-lg sm:text-xl font-extrabold tabular-nums ${item.accent}`}>
                {item.displayValue}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700">
                {item.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Street & Holiday Cards */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <motion.div
            whileHover={{ y: -6, rotate: -0.6 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
            className="bg-gradient-to-br from-white via-sky-50/70 to-cyan-50/80 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-7 shadow-[0_8px_0_0_rgba(14,165,233,0.18)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2.5 text-slate-900">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center shrink-0 animate-gentle-bob shadow-xs">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <h2 className="font-display text-xl font-extrabold">{siteContent.streetsCardTitle}</h2>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {siteContent.streetsCardDescription}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {siteContent.streets.map((street, idx) => {
                  const chipColors = [
                    'bg-blue-100 border-blue-300 text-blue-900',
                    'bg-emerald-100 border-emerald-300 text-emerald-900',
                    'bg-amber-100 border-amber-300 text-amber-900',
                  ];
                  return (
                    <motion.span
                      key={street.id}
                      initial={{ opacity: 0, scale: 0.88, y: 8 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18, delay: idx * 0.07 }}
                      whileHover={{ scale: 1.08, y: -3, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
                      className={`px-3.5 py-2 rounded-xl border-2 text-sm font-bold cursor-default ${chipColors[idx % chipColors.length]}`}
                    >
                      {street.name}
                    </motion.span>
                  );
                })}
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-sky-200/70 flex items-center justify-between">
              <span className="text-xs text-slate-600 font-semibold">
                {siteContent.heroBadgeLocation} · {siteContent.navLabels.homeStreetsMaxSeatsSuffix}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
              >
                <span>{siteContent.navLabels.homeHeroPrimaryCta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -6, rotate: 0.6 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
            className="bg-gradient-to-br from-white via-amber-50/70 to-orange-50/80 backdrop-blur-sm border-2 border-amber-300 rounded-3xl p-7 shadow-[0_8px_0_0_rgba(245,158,11,0.18)]"
          >
            <div className="flex items-center gap-2.5 text-slate-900">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 animate-wiggle shadow-xs">
                <Calendar className="w-5 h-5" />
              </span>
              <h2 className="font-display text-xl font-extrabold">{siteContent.holidayCardTitle}</h2>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {siteContent.holidayCardPara1}
            </p>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              {siteContent.holidayCardPara2}
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Bailey's 50-Tier Loyalty Club Section */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-14">
        <LoyaltyCardWidget
          onNavigate={onNavigate}
          onSummaryChange={setLoyaltySummary}
          onOpenSummary={() => setIsSummaryModalOpen(true)}
          externalSummaryTrigger={summaryTrigger}
          onLookupStateChange={({ loading, error }) => {
            setModalLookupLoading(loading);
            setModalLookupError(error);
          }}
        />
      </section>

      {/* Two Clean Options (£10 vs £15) */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {siteContent.servicesSectionTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {siteContent.servicesSectionSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('quiz')}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-100 to-teal-100 hover:from-emerald-200 hover:to-teal-200 border border-emerald-300 text-xs font-extrabold text-emerald-900 whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              {siteContent.navLabels.homeServicesQuizButton}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ x: 5, scale: 1.04 }}
              onClick={() => onNavigate('services')}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {siteContent.navLabels.homeServicesCompareLink}
            </motion.button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
        >
          {siteContent.packages.map((pkg) => {
            const is180 = pkg.id === '180';
            return (
              <motion.div
                key={pkg.id}
                whileHover={{ y: -8, scale: 1.02, rotate: is180 ? 0.6 : -0.6 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className={`relative overflow-hidden rounded-3xl p-7 sm:p-8 flex flex-col justify-between border-2 backdrop-blur-sm ${
                  is180
                    ? 'bg-gradient-to-br from-white via-sky-50/80 to-indigo-50/75 border-blue-600 shadow-[0_10px_0_0_rgba(37,99,235,0.24)]'
                    : 'bg-gradient-to-br from-white via-amber-50/60 to-yellow-50/75 border-amber-400 shadow-[0_8px_0_0_rgba(245,158,11,0.2)]'
                }`}
              >
                <div
                  aria-hidden="true"
                  className={`absolute top-0 left-0 right-0 h-2 ${
                    is180
                      ? 'bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-600 animate-gradient-flow'
                      : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 animate-gradient-flow'
                  }`}
                />
                <div className="pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold border ${
                        is180
                          ? 'bg-blue-100 border-blue-300 text-blue-800'
                          : 'bg-amber-100 border-amber-300 text-amber-900'
                      }`}
                    >
                      {is180 && <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-spin-slow" />}
                      {pkg.tierLabel}
                    </span>
                    <div className="text-right">
                      {loyaltySummary.tierInfo.discountGBP > 0 ? (
                        <div>
                          <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                            £{pkg.priceGBP}
                          </span>
                          <span
                            className={`ml-1.5 font-mono text-3xl font-extrabold tabular-nums ${
                              is180 ? 'text-emerald-700' : 'text-emerald-700'
                            }`}
                          >
                            £{Math.max(0.05, Number((pkg.priceGBP - loyaltySummary.tierInfo.discountGBP).toFixed(2))).toFixed(2)}
                          </span>
                          <p className="text-[11px] font-bold text-amber-800">
                            Tier {loyaltySummary.tierInfo.tier} (-£{loyaltySummary.tierInfo.discountGBP.toFixed(2)} off
                            {loyaltySummary.isOwnerPreview ? ' · Preview' : ''})
                          </p>
                        </div>
                      ) : (
                        <span
                          className={`font-mono text-3xl font-extrabold tabular-nums ${
                            is180 ? 'text-blue-700' : 'text-amber-700'
                          }`}
                        >
                          £{pkg.priceGBP}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {pkg.name}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {pkg.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm">
                    {pkg.highlights.map((item, hIdx) => (
                      <motion.li
                        key={item}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: hIdx * 0.045 }}
                        className="flex items-start gap-2.5 text-slate-700"
                      >
                        <span
                          className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            is180
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span>{item}</span>
                      </motion.li>
                    ))}
                    {pkg.limitations?.map((limit, lIdx) => (
                      <motion.li
                        key={limit}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: lIdx * 0.045 }}
                        className="flex items-start gap-2.5 text-slate-500"
                      >
                        <span className="w-5 h-5 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                          <X className="w-3.5 h-3.5" />
                        </span>
                        <span>{limit}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96, y: 2 }}
                  onClick={() => onNavigate('book')}
                  className={`btn-shimmer mt-7 w-full py-3.5 px-5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                    is180
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-[0_4px_0_0_rgba(30,58,138,0.3)]'
                      : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-[0_4px_0_0_rgba(180,83,9,0.22)]'
                  }`}
                >
                  <span>
                    {loyaltySummary.tierInfo.discountGBP > 0
                      ? `${siteContent.navLabels.homePackageCtaPrefix} (£${Math.max(0.05, Number((pkg.priceGBP - loyaltySummary.tierInfo.discountGBP).toFixed(2))).toFixed(2)}${loyaltySummary.isOwnerPreview ? ' · Preview' : ''})`
                      : `${siteContent.navLabels.homePackageCtaPrefix} (£${pkg.priceGBP})`}
                  </span>
                </motion.button>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Before & After Gallery */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="max-w-5xl mx-auto px-5 sm:px-6 pb-16"
      >
        <div className="mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {siteContent.gallerySectionTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {siteContent.gallerySectionSubtitle}
          </p>
        </div>

        <BeforeAfterGallery />
      </motion.section>

      {/* Seasonal Car Care Tips */}
      <SeasonalCarCareSection onNavigate={onNavigate} />

      {/* Bottom CTA */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        className="max-w-5xl mx-auto px-5 sm:px-6 pb-16"
      >
        <motion.div
          whileHover={{ y: -4, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 rounded-3xl p-7 sm:p-9 shadow-[0_10px_0_0_rgba(30,58,138,0.24)] flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-white animate-gradient-flow"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 -right-6 w-32 h-32 rounded-full bg-white/15 animate-orbit-float"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 left-12 w-24 h-24 rounded-full bg-amber-300/20 animate-gentle-bob"
          />
          <div className="relative z-10">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-300 animate-wiggle shrink-0" />
              <span>{siteContent.bottomCtaTitle}</span>
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-sky-100">
              {siteContent.bottomCtaSubtitle}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06, rotate: -1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('rules')}
              className="px-4 py-3 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors cursor-pointer shadow-xs"
            >
              {siteContent.navLabels.homeBottomRulesPrefix} {siteContent.houseRules.length} {siteContent.navLabels.rules}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07, y: -2, rotate: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('book')}
              className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-sky-50 text-blue-700 text-sm font-extrabold transition-colors cursor-pointer shadow-[0_4px_0_0_rgba(15,23,42,0.22)] group"
            >
              <span>{siteContent.navLabels.bookCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
          </div>
        </motion.div>
      </motion.section>

      <LoyaltySummaryModal
        open={isSummaryModalOpen}
        onClose={() => setIsSummaryModalOpen(false)}
        summary={loyaltySummary}
        basicPriceGBP={basicGBP}
        deepPriceGBP={deepGBP}
        onLookupAccount={handleModalLookupAccount}
        lookupLoading={modalLookupLoading}
        lookupError={modalLookupError}
        onNavigate={onNavigate}
      />
    </div>
  );
}
