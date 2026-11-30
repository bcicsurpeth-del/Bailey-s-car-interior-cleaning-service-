import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

const FAQ_BADGE_COLORS = [
  'from-amber-300 to-orange-400 text-slate-950',
  'from-sky-400 to-blue-600 text-white',
  'from-emerald-400 to-teal-600 text-white',
  'from-violet-400 to-fuchsia-600 text-white',
  'from-rose-400 to-pink-600 text-white',
  'from-cyan-400 to-indigo-600 text-white',
];

export function FaqSection() {
  const { siteContent } = useSiteContent();
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.16)]">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-500 via-violet-500 via-pink-500 to-amber-400 animate-gradient-flow"
      />
      <div className="pb-5 border-b border-violet-100 flex items-start justify-between gap-4 pt-1">
        <div>
          <p className="text-sm font-bold text-violet-700 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 animate-wiggle" />
            <span>{siteContent.pageHeaders.faqCardKicker}</span>
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            {siteContent.pageHeaders.faqCardTitle}
          </h2>
          <p className="mt-1.5 text-sm font-medium text-slate-600">
            {siteContent.pageHeaders.faqCardSubtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        {siteContent.faqs.map((item, idx) => {
          const isOpen = !!openIds[item.id];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: idx * 0.06 }}
              whileHover={{ scale: 1.015, x: 4 }}
              whileTap={{ scale: 0.99 }}
              className={`rounded-2xl border-2 transition-colors overflow-hidden ${
                isOpen
                  ? 'border-blue-600 bg-gradient-to-r from-sky-50/90 to-indigo-50/80 shadow-[0_4px_0_0_rgba(37,99,235,0.18)]'
                  : 'border-sky-200 bg-white hover:border-violet-400 hover:bg-violet-50/25'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 cursor-pointer group"
              >
                <span className="font-display text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-3">
                  <motion.span
                    animate={{
                      rotate: isOpen ? [0, -10, 8, 0] : 0,
                      scale: isOpen ? 1.12 : 1,
                    }}
                    transition={{ type: 'tween', duration: 0.3 }}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br font-mono text-xs font-extrabold shrink-0 tabular-nums group-hover:rotate-6 group-hover:scale-110 transition-transform shadow-xs ${
                      FAQ_BADGE_COLORS[idx % FAQ_BADGE_COLORS.length]
                    }`}
                  >
                    0{idx + 1}
                  </motion.span>
                  <span>{item.question}</span>
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-bold whitespace-nowrap ${
                      isOpen ? 'text-blue-700' : 'text-violet-700'
                    }`}
                  >
                    {isOpen ? siteContent.pageHeaders.faqTapCloseLabel : siteContent.pageHeaders.faqTapOpenLabel}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 340, damping: 20 }}
                    className="inline-flex"
                  >
                    <ChevronDown className="w-5 h-5 text-blue-600" />
                  </motion.span>
                </span>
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
                    <motion.p
                      initial={{ y: -6 }}
                      animate={{ y: 0 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="px-5 pb-5 pl-16 text-sm sm:text-base text-slate-700 leading-relaxed"
                    >
                      {item.answer}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
