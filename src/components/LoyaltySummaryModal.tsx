import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  PiggyBank,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import {
  LOYALTY_MILESTONES,
  LoyaltySummaryStats,
  setOwnerLoyaltyPreviewActive,
} from '../utils/loyalty';
import { formatFriendlyDate } from '../utils/bookingSchedule';

interface LoyaltySummaryModalProps {
  open: boolean;
  onClose: () => void;
  summary: LoyaltySummaryStats;
  basicPriceGBP: number;
  deepPriceGBP: number;
  onLookupAccount: (email: string, phone: string) => Promise<void>;
  lookupLoading: boolean;
  lookupError: string;
  onNavigate?: (page: PageId) => void;
}

export function LoyaltySummaryModal({
  open,
  onClose,
  summary,
  basicPriceGBP,
  deepPriceGBP,
  onLookupAccount,
  lookupLoading,
  lookupError,
  onNavigate,
}: LoyaltySummaryModalProps) {
  const [modalEmail, setModalEmail] = useState(summary.checkedEmail || '');
  const [modalPhone, setModalPhone] = useState('');

  useEffect(() => {
    if (summary.checkedEmail) {
      setModalEmail(summary.checkedEmail);
    }
  }, [summary.checkedEmail]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleModalLookup = (e: FormEvent) => {
    e.preventDefault();
    if (!modalEmail.trim() || !modalPhone.trim()) return;
    void onLookupAccount(modalEmail, modalPhone);
  };

  const { tierInfo } = summary;
  const discountedBasic = Math.max(
    0.05,
    Number((basicPriceGBP - tierInfo.discountGBP).toFixed(2)),
  );
  const discountedDeep = Math.max(
    0.05,
    Number((deepPriceGBP - tierInfo.discountGBP).toFixed(2)),
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/65 backdrop-blur-sm overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="loyalty-summary-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 warm:bg-[#fffbf5] border-2 border-amber-300 dark:border-emerald-500/40 warm:border-amber-400 rounded-3xl shadow-2xl text-slate-900 dark:text-slate-100"
          >
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-white/95 dark:bg-slate-900/95 warm:bg-[#fffbf5]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 warm:border-amber-200">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                  <PiggyBank className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                    Bailey’s 50-Tier Loyalty Program
                  </p>
                  <h2
                    id="loyalty-summary-modal-title"
                    className="font-display text-lg sm:text-xl font-extrabold truncate text-slate-900 dark:text-white"
                  >
                    Loyalty Summary &amp; Savings to Date
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Loyalty Summary modal"
                className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              {/* Clear Owner Simulation Banner */}
              {summary.isOwnerPreview && (
                <div className="p-4 rounded-2xl bg-violet-50 dark:bg-violet-950/60 border-2 border-violet-300 dark:border-violet-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-violet-950 dark:text-violet-100">
                    <Eye className="w-5 h-5 text-violet-600 dark:text-violet-300 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold">
                        Owner Top-Tier Preview Mode (Tier 50 Demo — Not a real client account)
                      </p>
                      <p className="mt-0.5 text-xs text-violet-800 dark:text-violet-200">
                        This summary is simulating 49 past completed cleanings so you can preview how a Tier 50 Master Legend client views their savings.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOwnerLoyaltyPreviewActive(false)}
                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Exit Owner Preview
                  </button>
                </div>
              )}

              {/* Primary Savings Hero */}
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                      Total Money Earned Back to Date
                    </p>
                    <p className="mt-1 font-mono text-4xl sm:text-5xl font-extrabold tabular-nums">
                      £{summary.totalSavingsToDateGBP.toFixed(2)}
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-emerald-50 leading-relaxed max-w-md">
                      {summary.totalCompletedCleans > 0
                        ? `Calculated across your ${summary.totalCompletedCleans} completed clean${summary.totalCompletedCleans === 1 ? '' : 's'} (tiers scale from £0.00 at Tier 1 up to £3.50 off per service at Tier 50).`
                        : 'You start at Tier 1 (£0.00 off). Each completed clean moves you up a tier, scaling up to £3.50 off per clean at Tier 50.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs shrink-0 sm:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                      Active Tier &amp; Discount
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold">
                      {tierInfo.badgeName}
                    </p>
                    <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-amber-300">
                      £{tierInfo.discountGBP.toFixed(2)} OFF
                    </p>
                    <p className="text-[11px] text-emerald-100">
                      Tier {tierInfo.tier} of 50 (£0.00 min → £3.50 max)
                    </p>
                  </div>
                </div>
              </div>

              {/* 3-Column Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 warm:bg-amber-50/70 border border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Completed Cleanings
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {summary.totalCompletedCleans}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {tierInfo.tier >= 50
                      ? 'Top Tier 50 achieved!'
                      : `${50 - tierInfo.tier} tiers left to max £3.50 off`}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 warm:bg-amber-50/70 border border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Total Spent vs. Standard
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    £{summary.totalPaidGBP.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Standard retail value: £{summary.totalStandardValueGBP.toFixed(2)}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 warm:bg-amber-50/70 border border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Your Next Clean Prices
                  </p>
                  <div className="mt-1 space-y-0.5 text-sm font-bold tabular-nums">
                    <p className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Light Clean:</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">
                        £{discountedBasic.toFixed(2)}{' '}
                        <span className="text-[11px] text-slate-400 line-through font-normal">
                          £{basicPriceGBP}
                        </span>
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-slate-600 dark:text-slate-300">Deep Clean:</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400">
                        £{discountedDeep.toFixed(2)}{' '}
                        <span className="text-[11px] text-slate-400 line-through font-normal">
                          £{deepPriceGBP}
                        </span>
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Lookup Bar inside Modal (only when not in Owner Preview) */}
              {!summary.isOwnerPreview && (
                <form
                  onSubmit={handleModalLookup}
                  className="p-4 rounded-2xl bg-amber-50/70 dark:bg-slate-800/60 border border-amber-200 dark:border-slate-700 space-y-2.5"
                >
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {summary.checkedEmail
                      ? `Verified rewards for ${summary.checkedName ? `${summary.checkedName} (${summary.checkedEmail})` : summary.checkedEmail} — switch account:`
                      : 'Enter your booking email and phone number to verify your account & savings:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      id="modal-loyalty-email"
                      type="email"
                      required
                      value={modalEmail}
                      onChange={(e) => setModalEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      aria-label="Booking email"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <input
                      id="modal-loyalty-phone"
                      type="tel"
                      required
                      value={modalPhone}
                      onChange={(e) => setModalPhone(e.target.value)}
                      placeholder="Booking phone (e.g. 07700 900123)"
                      aria-label="Booking phone number"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                    >
                      {lookupLoading ? 'Verifying...' : 'Verify & Calculate My Savings'}
                    </button>
                  </div>
                  {lookupError && (
                    <p className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                      <span>{lookupError}</span>
                    </p>
                  )}
                </form>
              )}

              {/* 50-Tier Milestone Ladder */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>All 50 Loyalty Tiers (£0.00 to £3.50 off)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {LOYALTY_MILESTONES.map((m) => {
                    const isCurrent =
                      tierInfo.tier >= m.minTier && tierInfo.tier <= m.maxTier;
                    const isUnlocked = tierInfo.tier >= m.minTier;
                    return (
                      <div
                        key={m.name}
                        className={`p-3 rounded-xl border text-xs transition-colors ${
                          isCurrent
                            ? 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-500 text-slate-900 dark:text-amber-100 ring-2 ring-amber-400/50'
                            : isUnlocked
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-slate-800 dark:text-emerald-100'
                              : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <p className="font-extrabold truncate">{m.name}</p>
                        <p className="font-mono text-[11px] mt-0.5 tabular-nums">
                          Tiers {m.minTier}–{m.maxTier}
                        </p>
                        <p className="font-mono font-bold text-[11px] mt-1 tabular-nums text-emerald-700 dark:text-emerald-400">
                          {m.minDiscount}–{m.maxDiscount} off
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Per-Visit Cleaning History Ledger */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Cleaning History &amp; Money Earned Back</span>
                  </h3>
                  <span className="text-xs font-mono font-bold tabular-nums text-slate-500 dark:text-slate-400">
                    {summary.history.length} visit{summary.history.length === 1 ? '' : 's'}
                  </span>
                </div>

                {summary.history.length === 0 ? (
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-center space-y-2">
                    <CalendarCheck2 className="w-7 h-7 text-slate-400 mx-auto" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      {summary.checkedEmail
                        ? `No completed cleanings found yet for ${summary.checkedEmail}.`
                        : 'No completed cleaning history loaded yet.'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      You start at Tier 1 (£0.00 off on your first clean). Each completed clean moves you up a tier—earning bigger savings every visit up to £3.50 off per service at Tier 50!
                    </p>
                  </div>
                ) : (
                  <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                      {summary.history.map((item) => (
                        <div
                          key={item.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900/60 text-xs sm:text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {formatFriendlyDate(item.date)} · {item.startTime}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {item.service} · Tier {item.tierAtVisit} unlocked
                            </p>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <p className="font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center justify-end gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>+£{item.earnedBackGBP.toFixed(2)} earned back</span>
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Paid £{item.priceGBP.toFixed(2)} (Standard £{item.standardPriceGBP.toFixed(2)})
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-3 bg-emerald-50 dark:bg-emerald-950/50 border-t border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs sm:text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                      <span>Total Loyalty Value Earned Back</span>
                      <span className="font-mono text-base tabular-nums">
                        £{summary.totalSavingsToDateGBP.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Close
                </button>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('book');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Book with £{tierInfo.discountGBP.toFixed(2)} Off</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
