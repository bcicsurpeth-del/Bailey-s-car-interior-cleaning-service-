import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, ChevronDown, Sparkles, X } from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { ResilientImage } from '../components/ResilientImage';
import dashboardImg from '../assets/images/dashboard_care_detail_1794748846050.jpg';

interface ServicesPageProps {
  onNavigate: (page: PageId) => void;
}

const ZONE_BADGE_COLORS = [
  'from-sky-400 to-blue-600 text-white',
  'from-amber-400 to-orange-500 text-white',
  'from-emerald-400 to-teal-600 text-white',
  'from-violet-400 to-fuchsia-600 text-white',
  'from-rose-400 to-pink-600 text-white',
  'from-cyan-400 to-indigo-600 text-white',
  'from-lime-500 to-emerald-600 text-white',
  'from-orange-400 to-red-500 text-white',
];

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  const { siteContent } = useSiteContent();
  const { packages, comparisonRows, interiorZones } = siteContent;
  const basicPkg = packages[0];
  const deepPkg = packages[1] ?? packages[0];

  const [openZones, setOpenZones] = useState<Record<string, boolean>>({
    seats: true,
    dashboard: true,
  });

  const allOpen = interiorZones.every((z) => !!openZones[z.id]);

  const toggleZone = (id: string) => {
    setOpenZones((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllZones = () => {
    if (allOpen) {
      setOpenZones({});
    } else {
      const next: Record<string, boolean> = {};
      interiorZones.forEach((z) => {
        next[z.id] = true;
      });
      setOpenZones(next);
    }
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-12">
        {/* Fun Header */}
        <motion.section
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          whileHover={{ y: -3 }}
          className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/70 to-indigo-50/60 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-7 sm:p-9 shadow-[0_10px_0_0_rgba(14,165,233,0.18)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow"
          />
          <div className="lg:col-span-7 pt-1">
            <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
              <span>{siteContent.pageHeaders.servicesKicker}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {basicPkg.shortTitle} (£{basicPkg.priceGBP}) vs{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 bg-clip-text text-transparent">
                {deepPkg.shortTitle} (£{deepPkg.priceGBP})
              </span>
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {siteContent.servicesSectionSubtitle}
            </p>
            <div className="mt-4">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate('quiz')}
                className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
              >
                <span>{siteContent.pageHeaders.servicesQuizButton}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
          <motion.div
            whileHover={{ scale: 1.03, rotate: 0.8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="lg:col-span-5 rounded-2xl overflow-hidden border-2 border-cyan-300 h-52 sm:h-56 shadow-sm group"
          >
            <ResilientImage
              src={dashboardImg}
              alt={siteContent.popups.servicesHeroImageAlt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              caption={siteContent.popups.servicesHeroImageCaption}
            />
          </motion.div>
        </motion.section>

        {/* Simple Side-by-Side Table */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="bg-white/95 backdrop-blur-sm border-2 border-cyan-300 rounded-3xl overflow-hidden shadow-[0_8px_0_0_rgba(6,182,212,0.16)]"
        >
          <div className="px-6 sm:px-8 py-5 border-b border-cyan-200 bg-gradient-to-r from-sky-100/80 via-cyan-50/70 to-emerald-50/70">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {siteContent.pageHeaders.servicesComparisonTitle}
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            <div className="hidden sm:grid grid-cols-3 gap-4 px-8 py-3 text-xs font-extrabold text-slate-600 bg-slate-50/80">
              <span>{siteContent.pageHeaders.servicesTableColIncluded}</span>
              <span className="text-amber-700">
                {basicPkg.durationMinutes} Mins (£{basicPkg.priceGBP} {basicPkg.tierLabel})
              </span>
              <span className="text-blue-700">
                {deepPkg.durationMinutes} Mins (£{deepPkg.priceGBP} {deepPkg.tierLabel})
              </span>
            </div>
            {comparisonRows.map((row, idx) => (
              <motion.div
                key={row.feature}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ x: 5, backgroundColor: 'rgba(224, 242, 254, 0.5)' }}
                transition={{ type: 'spring', stiffness: 320, damping: 22, delay: idx * 0.04 }}
                className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-4 px-6 sm:px-8 py-4 text-sm"
              >
                <p className="font-bold text-slate-900">{row.feature}</p>
                <p className="text-slate-600">{row.basic}</p>
                <p className="font-bold text-blue-700">{row.deep}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Two Package Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {packages.map((pkg) => {
            const is180 = pkg.id === '180';
            return (
              <motion.div
                key={pkg.id}
                whileHover={{ y: -8, scale: 1.02, rotate: is180 ? 0.6 : -0.6 }}
                transition={{ type: 'spring', stiffness: 340, damping: 18 }}
                className={`relative overflow-hidden rounded-3xl p-7 sm:p-8 flex flex-col justify-between border-2 backdrop-blur-sm ${
                  is180
                    ? 'bg-gradient-to-br from-white via-sky-50/80 to-indigo-50/80 border-blue-600 shadow-[0_10px_0_0_rgba(37,99,235,0.24)]'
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
                    <span
                      className={`font-mono text-3xl font-extrabold tabular-nums ${
                        is180 ? 'text-blue-700' : 'text-amber-700'
                      }`}
                    >
                      £{pkg.priceGBP}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {pkg.name}
                  </h2>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {pkg.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm">
                    {pkg.highlights.map((h, hIdx) => (
                      <motion.li
                        key={h}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: hIdx * 0.04 }}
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
                        <span>{h}</span>
                      </motion.li>
                    ))}
                    {pkg.limitations?.map((l, lIdx) => (
                      <motion.li
                        key={l}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: lIdx * 0.04 }}
                        className="flex items-start gap-2.5 text-slate-500"
                      >
                        <span className="w-5 h-5 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                          <X className="w-3.5 h-3.5" />
                        </span>
                        <span>{l}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96, y: 2 }}
                  onClick={() => onNavigate('book')}
                  className={`btn-shimmer mt-7 w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold transition-colors cursor-pointer group ${
                    is180
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-[0_4px_0_0_rgba(30,58,138,0.28)]'
                      : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-[0_4px_0_0_rgba(180,83,9,0.22)]'
                  }`}
                >
                  <span>{`${siteContent.navLabels.homePackageCtaPrefix} (£${pkg.priceGBP})`}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.button>
              </motion.div>
            );
          })}
        </section>

        {/* Clean Expandable Part-by-Part List */}
        <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.16)]">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 animate-gradient-flow"
          />
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-violet-100 pt-1">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {siteContent.pageHeaders.servicesZonesTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {siteContent.pageHeaders.servicesZonesSubtitle}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleAllZones}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-100 to-fuchsia-100 hover:from-violet-200 hover:to-fuchsia-200 border border-violet-300 text-sm font-bold text-violet-900 cursor-pointer"
            >
              {allOpen
                ? siteContent.pageHeaders.servicesZonesCloseLabel
                : `${siteContent.pageHeaders.servicesZonesExpandPrefix} ${interiorZones.length}`}
            </motion.button>
          </div>

          <div className="divide-y divide-slate-100">
            {interiorZones.map((zone, idx) => {
              const isOpen = !!openZones[zone.id];
              return (
                <motion.div
                  key={zone.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22, delay: idx * 0.03 }}
                  className="py-4"
                >
                  <button
                    type="button"
                    onClick={() => toggleZone(zone.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer group"
                  >
                    <span className="font-display text-lg font-bold text-slate-900 group-hover:text-blue-600 group-hover:translate-x-1 transition-all flex items-center gap-3">
                      <motion.span
                        animate={{
                          rotate: isOpen ? 360 : 0,
                          scale: isOpen ? 1.1 : 1,
                        }}
                        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                        className={`w-7 h-7 rounded-lg bg-gradient-to-br text-xs font-mono font-extrabold flex items-center justify-center shrink-0 tabular-nums shadow-xs ${
                          ZONE_BADGE_COLORS[idx % ZONE_BADGE_COLORS.length]
                        }`}
                      >
                        {idx + 1}
                      </motion.span>
                      <span>{zone.name}</span>
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                      className="inline-flex"
                    >
                      <ChevronDown className="w-5 h-5 text-blue-600" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <motion.div
                          initial={{ y: -6, scale: 0.985 }}
                          animate={{ y: 0, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                          className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pb-2"
                        >
                          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 to-yellow-50/70 border-2 border-amber-200">
                            <p className="text-xs font-extrabold text-amber-800">
                              {basicPkg.shortTitle} (£{basicPkg.priceGBP})
                            </p>
                            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                              {zone.clean120}
                            </p>
                          </div>
                          <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50/80 to-indigo-50/70 border-2 border-blue-200">
                            <p className="text-xs font-extrabold text-blue-700">
                              {deepPkg.shortTitle} (£{deepPkg.priceGBP})
                            </p>
                            <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                              {zone.clean180}
                            </p>
                          </div>
                          <p className="md:col-span-2 text-xs text-slate-600 px-1">
                            <strong className="text-slate-800">
                              {siteContent.pageHeaders.servicesZoneCareNotePrefix}
                            </strong>{' '}
                            {zone.careNote}
                          </p>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
