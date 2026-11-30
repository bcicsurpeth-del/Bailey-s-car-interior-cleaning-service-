import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  KeyRound,
  MapPin,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';

interface WhyChooseMePageProps {
  onNavigate: (page: PageId) => void;
}

const STAT_STYLES = [
  { card: 'border-sky-200 bg-sky-50/80', text: 'text-blue-700' },
  { card: 'border-emerald-200 bg-emerald-50/80', text: 'text-emerald-700' },
  { card: 'border-amber-200 bg-amber-50/80', text: 'text-amber-700' },
  { card: 'border-violet-200 bg-violet-50/80', text: 'text-violet-700' },
];

const TIMELINE_STYLES = [
  { accent: 'border-sky-300 bg-sky-50/75', badgeClass: 'text-blue-700' },
  { accent: 'border-emerald-300 bg-emerald-50/75', badgeClass: 'text-emerald-700' },
  { accent: 'border-amber-300 bg-amber-50/75', badgeClass: 'text-amber-700' },
  { accent: 'border-violet-300 bg-violet-50/75', badgeClass: 'text-violet-700' },
  { accent: 'border-cyan-300 bg-cyan-50/75', badgeClass: 'text-cyan-700' },
];

const GUARANTEE_STYLES = [
  { icon: KeyRound, cardStyle: 'border-sky-300 bg-sky-50/65', iconBg: 'bg-blue-600 text-white' },
  { icon: ShieldCheck, cardStyle: 'border-emerald-300 bg-emerald-50/65', iconBg: 'bg-emerald-600 text-white' },
  { icon: Volume2, cardStyle: 'border-amber-300 bg-amber-50/65', iconBg: 'bg-amber-600 text-white' },
  { icon: Clock, cardStyle: 'border-violet-300 bg-violet-50/65', iconBg: 'bg-violet-600 text-white' },
];

export function WhyChooseMePage({ onNavigate }: WhyChooseMePageProps) {
  const { siteContent } = useSiteContent();
  const wcm = siteContent.whyChooseMe;
  const [selectedCompetitor, setSelectedCompetitor] = useState<string>(
    () => wcm.competitors[0]?.id ?? 'concept-auto',
  );

  const deepPkg = siteContent.packages[1] ?? siteContent.packages[0];
  const deepPrice = deepPkg.priceGBP;

  const activeComp =
    wcm.competitors.find((c) => c.id === selectedCompetitor) ?? wcm.competitors[0];
  const minSaving = activeComp ? Math.max(0, activeComp.minComparePrice - deepPrice) : 0;
  const maxSaving = activeComp ? Math.max(0, activeComp.maxComparePrice - deepPrice) : 0;

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-12">
        {/* Obvious, Plain-English Top Header */}
        <motion.section
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/80 to-indigo-50/75 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-7 sm:p-10 shadow-[0_10px_0_0_rgba(14,165,233,0.18)]"
        >
          <div
            aria-hidden="true"
            className="h-2 w-full bg-gradient-to-r from-blue-600 via-cyan-400 via-emerald-400 to-amber-400 animate-gradient-flow rounded-full mb-6"
          />

          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-bold text-blue-700 flex flex-wrap items-center gap-2">
              <span>{wcm.kicker}</span>
              <span aria-hidden="true">·</span>
              <span>{siteContent.heroBadgeLocation}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight text-balance">
              {wcm.titleStart}{' '}
              <span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                {wcm.titleHighlight}
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              {wcm.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onNavigate('book')}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)] group"
              >
                <span>{wcm.primaryCta}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_3px_0_0_rgba(180,83,9,0.22)]"
              >
                <span>{wcm.secondaryCta}</span>
              </motion.button>
            </div>
          </div>

          {/* Real Numbers at a Glance */}
          <div className="mt-8 pt-7 border-t border-sky-200 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {wcm.stats.map((stat, idx) => {
              const st = STAT_STYLES[idx % STAT_STYLES.length];
              return (
                <div
                  key={`${stat.value}-${idx}`}
                  className={`rounded-2xl border px-4 py-3.5 ${st.card}`}
                >
                  <p className={`font-mono text-xl sm:text-2xl font-extrabold tabular-nums ${st.text}`}>
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-600">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Interactive Local Comparison Switcher */}
        {wcm.competitors.length > 0 && activeComp && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="bg-white/95 backdrop-blur-sm border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(16,185,129,0.16)]"
          >
            <div className="pb-6 border-b border-emerald-100 space-y-4">
              <div>
                <p className="text-xs font-bold text-emerald-700">{wcm.switcherKicker}</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                  {wcm.switcherTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{wcm.switcherSubtitle}</p>
              </div>

              <div
                role="tablist"
                aria-label="Compare Bailey against local businesses"
                className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 border border-slate-200"
              >
                {wcm.competitors.map((comp) => {
                  const isSelected = comp.id === activeComp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCompetitor(comp.id)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-white text-blue-700 shadow-xs border border-sky-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {comp.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Selected Local Competitor Card */}
              <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/70 p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-extrabold text-rose-700">
                    {activeComp.name} · {activeComp.whatTheyAre}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{activeComp.locationArea}</span>
                  </p>

                  <p className="mt-3 font-mono text-lg sm:text-xl font-extrabold text-rose-700 tabular-nums">
                    {activeComp.typicalPriceLabel}
                  </p>

                  <p className="mt-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <strong className="text-slate-900">{wcm.bestSuitedForLabel}</strong>{' '}
                    {activeComp.bestSuitedFor}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {activeComp.whyOverkillOrFrustrating.map((reason, rIdx) => (
                      <li key={rIdx} className="flex items-start gap-2.5">
                        <X className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Why My Clean Makes More Sense */}
              <div className="rounded-2xl border-2 border-blue-500 bg-gradient-to-br from-sky-50/90 via-blue-50/70 to-emerald-50/70 p-6 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-extrabold text-blue-700 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        {wcm.baileyColPrefix} {activeComp.name}
                      </span>
                    </p>
                    <span className="font-mono text-2xl font-extrabold text-blue-700 tabular-nums">
                      £{deepPrice} flat
                    </span>
                  </div>

                  <p className="mt-2 font-display text-lg font-extrabold text-slate-900 leading-snug">
                    {activeComp.myWinHeadline}
                  </p>

                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {activeComp.whyImBetter.map((adv, aIdx) => (
                      <li key={aIdx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{adv}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-sky-200 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold text-emerald-800 font-mono tabular-nums">
                    {minSaving > 0
                      ? `Estimated saving: £${minSaving}${maxSaving > minSaving ? `–£${maxSaving}` : '+'} per clean`
                      : `6× longer clean (180 mins vs ~25m queue) for £${deepPrice}`}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('book')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>
                      {wcm.bookButtonPrefix} £{deepPrice} Clean
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* Complete 7-Column Comparison Table */}
        <section className="bg-white/95 backdrop-blur-sm border-2 border-cyan-300 rounded-3xl overflow-hidden shadow-[0_8px_0_0_rgba(6,182,212,0.16)]">
          <div className="px-6 sm:px-8 py-5 border-b border-cyan-200 bg-gradient-to-r from-sky-100/80 via-cyan-50/70 to-emerald-50/70">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
              {wcm.matrixTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{wcm.matrixSubtitle}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-extrabold">
                  <th className="py-3.5 px-4 w-40">{wcm.matrixColFeature}</th>
                  <th className="py-3.5 px-4 bg-sky-50/90 text-blue-800 border-x border-sky-200">
                    {wcm.matrixColBailey}
                  </th>
                  <th className="py-3.5 px-4 text-rose-800">
                    {wcm.competitors[0]?.name ?? 'Concept Auto Detailing'}
                  </th>
                  <th className="py-3.5 px-4 text-rose-800">
                    {wcm.competitors[1]?.name ?? 'DMValets'}
                  </th>
                  <th className="py-3.5 px-4 text-rose-800">
                    {wcm.competitors[2]?.name ?? 'Just Car Care LTD'}
                  </th>
                  <th className="py-3.5 px-4 text-rose-800">
                    {wcm.competitors[3]?.name ?? 'Stanley Hand Car Wash'}
                  </th>
                  <th className="py-3.5 px-4 text-rose-800">
                    {wcm.competitors[4]?.name ?? 'Pelton Hand Car Wash'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wcm.matrixRows.map((row, idx) => (
                  <tr key={`${row.metric}-${idx}`} className="hover:bg-sky-50/35 transition-colors align-top">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{row.metric}</td>
                    <td className="py-3.5 px-4 bg-sky-50/55 border-x border-sky-100 font-bold text-blue-800">
                      <span className="inline-flex items-start gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{row.bailey}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{row.concept}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.dmValets}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.justCarCare}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.stanley}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.pelton}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Realistic Step-by-Step Timeline */}
        <section className="bg-white/95 backdrop-blur-sm border-2 border-indigo-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(99,102,241,0.16)] space-y-6">
          <div className="border-b border-indigo-100 pb-5">
            <p className="text-xs font-bold text-indigo-700">{wcm.timelineKicker}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {wcm.timelineTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
              {wcm.timelineSubtitle}
            </p>
          </div>

          <div className="space-y-4">
            {wcm.timelineSteps.map((stage, idx) => {
              const st = TIMELINE_STYLES[idx % TIMELINE_STYLES.length];
              return (
                <div
                  key={`${stage.step}-${idx}`}
                  className={`rounded-2xl border-2 p-5 sm:p-6 ${st.accent}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono text-sm font-extrabold tabular-nums ${st.badgeClass}`}
                      >
                        {stage.step}.
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                        {stage.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">
                      {stage.timeRange}
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 lg:grid-cols-12 gap-4 text-sm">
                    <div className="lg:col-span-7 flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-bold text-slate-900 text-xs mb-0.5">
                          {wcm.timelineBaileyLabel}
                        </p>
                        <p className="text-slate-700 leading-relaxed">{stage.myAction}</p>
                      </div>
                    </div>
                    <div className="lg:col-span-5 flex items-start gap-2.5">
                      <X
                        className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-bold text-rose-800 text-xs mb-0.5">
                          {wcm.timelineRushLabel}
                        </p>
                        <p className="text-slate-600 leading-relaxed">{stage.elsewhere}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Common-Sense Safeguards */}
        <section className="space-y-5">
          <div>
            <p className="text-xs sm:text-sm font-bold text-emerald-700">{wcm.guaranteesKicker}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {wcm.guaranteesTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {wcm.guarantees.map((item, idx) => {
              const gStyle = GUARANTEE_STYLES[idx % GUARANTEE_STYLES.length];
              const Icon = gStyle.icon;
              return (
                <div
                  key={`${item.title}-${idx}`}
                  className={`border-2 rounded-3xl p-6 sm:p-7 ${gStyle.cardStyle}`}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${gStyle.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-bold text-blue-700">{item.summary}</p>
                    </div>
                  </div>
                  <p className="mt-3.5 text-sm text-slate-700 leading-relaxed">{item.details}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
