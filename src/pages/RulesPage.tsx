import { motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Car,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';

interface RulesPageProps {
  onNavigate: (page: PageId) => void;
}

const RULE_BADGE_COLORS = [
  'bg-gradient-to-br from-amber-300 to-orange-400 text-slate-950',
  'bg-gradient-to-br from-sky-400 to-blue-600 text-white',
  'bg-gradient-to-br from-emerald-400 to-teal-600 text-white',
  'bg-gradient-to-br from-violet-400 to-fuchsia-600 text-white',
  'bg-gradient-to-br from-rose-400 to-pink-600 text-white',
  'bg-gradient-to-br from-cyan-400 to-indigo-600 text-white',
];

export function RulesPage({ onNavigate }: RulesPageProps) {
  const { siteContent } = useSiteContent();
  const { streets, houseRules, packages, contact } = siteContent;
  const priceLine = packages
    .map((p) => `£${p.priceGBP} (${p.durationMinutes} mins)`)
    .join(' or ');

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 space-y-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
            <span>{siteContent.pageHeaders.rulesKicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.pageHeaders.rulesTitleStart}{' '}
            <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">
              {siteContent.pageHeaders.rulesTitleHighlight}
            </span>
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            {siteContent.pageHeaders.rulesSubtitle}
          </p>
        </motion.div>

        {/* Where I Clean & Holiday Hours */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            whileHover={{ y: -6, rotate: -0.6 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
            className="bg-gradient-to-br from-white via-sky-50/75 to-cyan-50/80 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-7 shadow-[0_8px_0_0_rgba(14,165,233,0.18)]"
          >
            <div className="flex items-center gap-2.5 text-slate-900">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center shrink-0 animate-gentle-bob shadow-xs">
                <MapPin className="w-5 h-5" />
              </span>
              <h2 className="font-display text-xl font-extrabold">{siteContent.streetsCardTitle}</h2>
            </div>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              I only deliver my services to people who live in {siteContent.heroBadgeLocation} on:
            </p>
            <ul className="mt-4 space-y-2 text-sm font-bold text-slate-900">
              {streets.map((street, idx) => {
                const pillStyles = [
                  'bg-blue-100/80 border-blue-300 text-blue-950',
                  'bg-emerald-100/80 border-emerald-300 text-emerald-950',
                  'bg-amber-100/80 border-amber-300 text-amber-950',
                ];
                return (
                  <motion.li
                    key={street.id}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20, delay: idx * 0.07 }}
                    whileHover={{ x: 6, scale: 1.02 }}
                    className={`px-4 py-2.5 rounded-xl border-2 ${pillStyles[idx % pillStyles.length]}`}
                  >
                    {street.name}
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>

          <motion.div
            whileHover={{ y: -6, rotate: 0.6 }}
            transition={{ type: 'spring', stiffness: 340, damping: 18 }}
            className="bg-gradient-to-br from-white via-amber-50/70 to-orange-50/80 backdrop-blur-sm border-2 border-amber-300 rounded-3xl p-7 shadow-[0_8px_0_0_rgba(245,158,11,0.18)] flex flex-col justify-between space-y-5"
          >
            <div>
              <div className="flex items-center gap-2.5 text-slate-900">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 animate-wiggle shadow-xs">
                  <Calendar className="w-5 h-5" />
                </span>
                <h2 className="font-display text-xl font-extrabold">{siteContent.holidayCardTitle}</h2>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {siteContent.holidayCardPara1}
              </p>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {siteContent.holidayCardPara2}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 animate-gentle-bob" />
              <p className="text-sm text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Online payment:</strong> {priceLine} paid via Bailey&apos;s Monzo.me link when booking (debit card, Apple Pay, Google Pay, or Monzo—your appointment isn’t officially confirmed until Bailey confirms payment, and payments are non-refundable once sent).
              </p>
            </div>
          </motion.div>
        </section>

        {/* Maximum 5 Seats Only Callout */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -3, scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          className="bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-300 rounded-3xl p-6 sm:p-7 shadow-[0_8px_0_0_rgba(244,63,94,0.16)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <span className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shrink-0 animate-bounce-pop shadow-xs">
              <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-rose-400/50 animate-pulse-ring pointer-events-none" />
              <ShieldAlert className="w-6 h-6 relative z-10" />
            </span>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-rose-950">
                {siteContent.pageHeaders.rulesSeatWarningTitle}
              </h2>
              <p className="mt-1 text-sm text-rose-900 leading-relaxed">
                {siteContent.pageHeaders.rulesSeatWarningBody}
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('car-type')}
            className="btn-shimmer inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-700 hover:to-orange-700 text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Car className="w-4 h-4" />
            <span>{siteContent.navLabels.homeHeroCarTypeCta}</span>
          </motion.button>
        </motion.section>

        {/* Rules List */}
        <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-7 sm:p-9 shadow-[0_8px_0_0_rgba(139,92,246,0.16)]">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-violet-500 via-pink-500 to-amber-400 animate-gradient-flow"
          />
          <h2 className="font-display text-2xl font-extrabold text-slate-900 pt-1">
            {siteContent.pageHeaders.rulesListTitle} ({houseRules.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {siteContent.pageHeaders.rulesListSubtitle}
          </p>

          <div className="mt-6 divide-y divide-slate-100">
            {houseRules.map((rule, idx) => (
              <motion.div
                key={rule.number}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20, delay: idx * 0.05 }}
                whileHover={{ x: 6 }}
                className="py-5 first:pt-2 last:pb-0 flex items-start gap-4 group"
              >
                <span
                  className={`font-mono text-sm font-extrabold w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 tabular-nums group-hover:rotate-6 group-hover:scale-110 transition-transform shadow-xs ${
                    RULE_BADGE_COLORS[idx % RULE_BADGE_COLORS.length]
                  }`}
                >
                  {rule.number}
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900">
                    {rule.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {rule.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Contact & Book CTA */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="bg-gradient-to-br from-white via-sky-50/75 to-indigo-50/75 backdrop-blur-sm border-2 border-blue-400 rounded-3xl p-7 sm:p-9 shadow-[0_8px_0_0_rgba(37,99,235,0.18)] space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {siteContent.pageHeaders.rulesContactTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {siteContent.pageHeaders.rulesContactSubtitle}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('book')}
              className="btn-shimmer inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)] group"
            >
              <span>{siteContent.pageHeaders.rulesGoToBookingButton}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
          </div>

          <div className="flex flex-wrap gap-3 text-sm pt-4 border-t border-sky-200/70">
            <motion.a
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.05 }}
              whileHover={{ scale: 1.04, y: -2 }}
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-sky-200 hover:border-blue-500 text-slate-800 font-semibold transition-colors shadow-xs"
            >
              <Mail className="w-4 h-4 text-blue-600" />
              <span>{contact.email}</span>
            </motion.a>
            <motion.a
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.1 }}
              whileHover={{ scale: 1.04, y: -2 }}
              href={contact.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-violet-200 hover:border-violet-500 text-slate-800 font-semibold transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-violet-600" />
              <span>{siteContent.popups.footerTelegramPrefix} {contact.telegramHandle}</span>
            </motion.a>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
