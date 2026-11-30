import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Eye,
  LogOut,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { OWNER_AUTH_EVENT } from '../utils/smsNotify';
import {
  clearClientSession,
  CLIENT_SESSION_CHANGED_EVENT,
  readStoredClientSession,
  saveVerifiedClientSession,
} from '../utils/clientSession';
import {
  calculateLoyaltySummary,
  getDiscountForTier,
  isOwnerLoyaltyPreviewActive,
  LoyaltySummaryStats,
  LoyaltyTierInfo,
  OWNER_LOYALTY_PREVIEW_EVENT,
  RawCompletedClean,
  setOwnerLoyaltyPreviewActive,
} from '../utils/loyalty';

interface LoyaltyCardWidgetProps {
  onNavigate?: (page: PageId) => void;
  compact?: boolean;
  onTierChange?: (tierInfo: LoyaltyTierInfo) => void;
  onSummaryChange?: (summary: LoyaltySummaryStats) => void;
  onOpenSummary?: () => void;
  externalSummaryTrigger?: { email: string; phone: string; nonce: number } | null;
  onLookupStateChange?: (state: { loading: boolean; error: string }) => void;
}

export function LoyaltyCardWidget({
  compact = false,
  onTierChange,
  onSummaryChange,
  onOpenSummary,
  externalSummaryTrigger,
  onLookupStateChange,
}: LoyaltyCardWidgetProps) {
  const { siteContent } = useSiteContent();
  const basicGBP = siteContent.packages[0]?.priceGBP ?? 10;
  const deepGBP = siteContent.packages[1]?.priceGBP ?? 15;

  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [rawCleans, setRawCleans] = useState<RawCompletedClean[]>([]);
  const [checkedEmail, setCheckedEmail] = useState<string>('');
  const [checkedName, setCheckedName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [ownerPreview, setOwnerPreview] = useState<boolean>(() =>
    isOwnerLoyaltyPreviewActive(),
  );
  const onLookupStateChangeRef = useRef(onLookupStateChange);
  onLookupStateChangeRef.current = onLookupStateChange;

  // Listen to Owner Preview toggle & Owner auth logout events
  useEffect(() => {
    const syncOwnerPreview = () => {
      setOwnerPreview(isOwnerLoyaltyPreviewActive());
    };
    window.addEventListener(OWNER_LOYALTY_PREVIEW_EVENT, syncOwnerPreview);
    window.addEventListener(OWNER_AUTH_EVENT, syncOwnerPreview);
    return () => {
      window.removeEventListener(OWNER_LOYALTY_PREVIEW_EVENT, syncOwnerPreview);
      window.removeEventListener(OWNER_AUTH_EVENT, syncOwnerPreview);
    };
  }, []);

  const fetchCompletedCleans = useCallback(
    async (email: string, phone: string, persistVerifiedSession = false) => {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPhone = phone.trim();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        const msg = 'Please enter a valid booking email address.';
        setErrorMsg(msg);
        onLookupStateChangeRef.current?.({ loading: false, error: msg });
        return;
      }
      if (trimmedPhone.replace(/\D/g, '').length < 7) {
        const msg = 'Please enter the phone number from your booking to verify your identity.';
        setErrorMsg(msg);
        onLookupStateChangeRef.current?.({ loading: false, error: msg });
        return;
      }

      setLoading(true);
      setErrorMsg('');
      onLookupStateChangeRef.current?.({ loading: true, error: '' });
      try {
        const res = await fetch('/api/client/loyalty-summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: trimmedEmail, phone: trimmedPhone }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || 'Could not verify your loyalty history right now.');
        }
        const list = Array.isArray(json.completedCleans)
          ? (json.completedCleans as RawCompletedClean[])
          : [];
        const verifiedName = typeof json.clientName === 'string' ? json.clientName.trim() : '';
        setRawCleans(list);
        setCheckedEmail(trimmedEmail);
        setCheckedName(verifiedName);
        if (persistVerifiedSession) {
          saveVerifiedClientSession({
            mode: 'client',
            email: trimmedEmail,
            phone: trimmedPhone,
            name: verifiedName || undefined,
          });
        }
        onLookupStateChangeRef.current?.({ loading: false, error: '' });
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Could not verify your loyalty history right now.';
        setErrorMsg(msg);
        onLookupStateChangeRef.current?.({ loading: false, error: msg });
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const syncFromStoredSession = useCallback(() => {
    const stored = readStoredClientSession();
    if (stored?.mode === 'client') {
      setEmailInput(stored.email);
      setPhoneInput(stored.phone);
      if (stored.name) setCheckedName(stored.name);
      void fetchCompletedCleans(stored.email, stored.phone, false);
    } else {
      setRawCleans([]);
      setCheckedEmail('');
      setCheckedName('');
      setEmailInput('');
      setPhoneInput('');
      setErrorMsg('');
    }
  }, [fetchCompletedCleans]);

  // Auto-load from active client session & sync when login/logout occurs anywhere
  useEffect(() => {
    syncFromStoredSession();
    window.addEventListener(CLIENT_SESSION_CHANGED_EVENT, syncFromStoredSession);
    return () => {
      window.removeEventListener(CLIENT_SESSION_CHANGED_EVENT, syncFromStoredSession);
    };
  }, [syncFromStoredSession]);

  // Trigger lookup when account details submitted from modal
  useEffect(() => {
    if (externalSummaryTrigger && externalSummaryTrigger.email && externalSummaryTrigger.phone) {
      setEmailInput(externalSummaryTrigger.email);
      setPhoneInput(externalSummaryTrigger.phone);
      void fetchCompletedCleans(
        externalSummaryTrigger.email,
        externalSummaryTrigger.phone,
        true,
      );
    }
  }, [externalSummaryTrigger, fetchCompletedCleans]);

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    void fetchCompletedCleans(emailInput, phoneInput, true);
  };

  const handleSwitchOrSignOut = () => {
    clearClientSession(true);
    setRawCleans([]);
    setCheckedEmail('');
    setCheckedName('');
    setEmailInput('');
    setPhoneInput('');
    setErrorMsg('');
  };

  const handleOpenAccountPopup = () => {
    window.dispatchEvent(new CustomEvent('bailey-open-account-gate'));
  };

  const summary = useMemo(
    () =>
      calculateLoyaltySummary(rawCleans, {
        basicGBP,
        deepGBP,
        isOwnerPreview: ownerPreview,
        checkedEmail,
        checkedName,
      }),
    [rawCleans, basicGBP, deepGBP, ownerPreview, checkedEmail, checkedName],
  );

  const { tierInfo } = summary;

  useEffect(() => {
    if (onTierChange) {
      onTierChange(tierInfo);
    }
  }, [tierInfo, onTierChange]);

  useEffect(() => {
    if (onSummaryChange) {
      onSummaryChange(summary);
    }
  }, [summary, onSummaryChange]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={`relative overflow-hidden bg-gradient-to-br from-white via-amber-50/50 to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border-2 ${
        ownerPreview
          ? 'border-violet-400 dark:border-violet-500'
          : 'border-amber-300 dark:border-emerald-500/40'
      } rounded-3xl ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      } shadow-[0_10px_30px_-10px_rgba(245,158,11,0.2)]`}
    >
      <div
        aria-hidden="true"
        className={`absolute top-0 left-0 right-0 h-2 animate-gradient-flow ${
          ownerPreview
            ? 'bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400'
            : 'bg-gradient-to-r from-amber-400 via-emerald-500 to-blue-600'
        }`}
      />

      {/* Explicit Owner Preview Notice */}
      {ownerPreview && (
        <div className="mb-4 p-3 rounded-2xl bg-violet-100/90 dark:bg-violet-950/70 border border-violet-300 dark:border-violet-700 flex flex-wrap items-center justify-between gap-2 text-xs text-violet-950 dark:text-violet-100">
          <div className="flex items-center gap-2 font-bold">
            <Eye className="w-4 h-4 text-violet-700 dark:text-violet-300 shrink-0" />
            <span>
              Owner Preview Mode: Simulated Tier 50 Top Tier (Not a real client account)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOwnerLoyaltyPreviewActive(false)}
            className="px-3 py-1 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-bold cursor-pointer whitespace-nowrap"
          >
            Exit Preview
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-amber-200/60 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <span
            className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tierInfo.badgeColor} border flex items-center justify-center shadow-md font-extrabold shrink-0`}
          >
            <Award className="w-6 h-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Bailey’s 50-Tier Loyalty Club
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Tier {tierInfo.tier} of 50
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {tierInfo.badgeName}
            </h3>
            {!ownerPreview && checkedEmail && (
              <p className="mt-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Rewards verified for {checkedName || checkedEmail} ({checkedEmail})
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Unmistakable Money Off Callout */}
        <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md sm:text-right shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
            Active Service Discount
          </p>
          <p className="font-mono text-xl sm:text-2xl font-extrabold tabular-nums">
            £{tierInfo.discountGBP.toFixed(2)} OFF ANY CLEAN
          </p>
          <p className="text-[10px] text-emerald-100 font-medium tabular-nums">
            Tier {tierInfo.tier} of 50 (£0.00 min · Max £3.50 at Tier 50)
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/80 border border-amber-200/70 dark:border-slate-700">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            {ownerPreview ? 'Simulated Completed Cleans' : 'Completed Cleans'}
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {tierInfo.completedCleanings}{' '}
            <span className="text-sm font-sans font-normal text-slate-500">cleans</span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium tabular-nums">
            {tierInfo.tier >= 50
              ? 'Max Tier 50 reached! Full £3.50 off unlocked.'
              : `1 more completed clean unlocks Tier ${tierInfo.tier + 1} (£${getDiscountForTier(tierInfo.tier + 1).toFixed(2)} off)`}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/85 dark:bg-slate-800/80 border border-amber-200/70 dark:border-slate-700 md:col-span-2">
          {ownerPreview ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-violet-800 dark:text-violet-300">
                  Top-Tier Owner Preview Active
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Simulated Tier 50 savings shown across Home &amp; Book pages (£{summary.totalSavingsToDateGBP.toFixed(2)} earned back in demo history).
                </p>
              </div>
              {onOpenSummary && (
                <button
                  type="button"
                  onClick={onOpenSummary}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shrink-0 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                >
                  <PiggyBank className="w-4 h-4" />
                  <span>Open Loyalty Summary</span>
                </button>
              )}
            </div>
          ) : checkedEmail ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Signed in as {checkedName || checkedEmail}
                  </span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                  {checkedEmail} · Earned back to date:{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    £{summary.totalSavingsToDateGBP.toFixed(2)}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onOpenSummary && (
                  <button
                    type="button"
                    onClick={onOpenSummary}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                  >
                    <PiggyBank className="w-3.5 h-3.5" />
                    <span>Loyalty Summary</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSwitchOrSignOut}
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Switch Account</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLookup} className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Verify your booking email &amp; phone number so your rewards match your account:
                </p>
                <button
                  type="button"
                  onClick={handleOpenAccountPopup}
                  className="text-[11px] font-extrabold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Open Welcome &amp; Sign-In Pop-Up
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  id={compact ? 'loyalty-email-book' : 'loyalty-email-home'}
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Booking email address..."
                  aria-label="Booking email address"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <input
                  id={compact ? 'loyalty-phone-book' : 'loyalty-phone-home'}
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Booking phone number..."
                  aria-label="Booking phone number"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-extrabold text-xs shrink-0 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                >
                  {loading ? 'Verifying...' : 'Sign In & Check Tier'}
                </button>
                {onOpenSummary && (
                  <button
                    type="button"
                    onClick={onOpenSummary}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shrink-0 cursor-pointer transition-colors shadow-xs whitespace-nowrap"
                  >
                    <PiggyBank className="w-3.5 h-3.5" />
                    <span>Loyalty Summary</span>
                  </button>
                )}
              </div>
              {errorMsg && <p className="text-xs text-rose-600 dark:text-rose-400 font-bold">{errorMsg}</p>}
            </form>
          )}
        </div>
      </div>

      {/* 50-Tier Explainer & Summary Trigger */}
      <div className="mt-5 pt-4 border-t border-amber-200/60 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <p className="flex items-center gap-1.5 font-medium">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            Each completed clean moves you up 1 tier (50 tiers total, from{' '}
            <strong className="text-slate-900 dark:text-white font-extrabold">£0.00 at Tier 1</strong>{' '}
            up to{' '}
            <strong className="text-slate-900 dark:text-white font-extrabold">£3.50 off at Tier 50</strong>)—right now you get{' '}
            <strong className="text-emerald-700 dark:text-emerald-400 font-extrabold font-mono tabular-nums">
              £{tierInfo.discountGBP.toFixed(2)} off
            </strong>{' '}
            your next clean!
          </span>
        </p>
        {onOpenSummary && (
          <button
            type="button"
            onClick={onOpenSummary}
            className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            See Total Earned Back (£{summary.totalSavingsToDateGBP.toFixed(2)}) →
          </button>
        )}
      </div>
    </motion.div>
  );
}
