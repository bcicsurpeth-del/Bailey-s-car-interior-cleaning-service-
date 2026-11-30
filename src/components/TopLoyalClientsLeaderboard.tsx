import { useCallback, useEffect, useState } from 'react';
import { Award, Crown, Medal, RefreshCw, Sparkles, Trophy } from 'lucide-react';
import { PageId } from '../data/baileyData';
import {
  getDiscountForTier,
  isOwnerLoyaltyPreviewActive,
  LOYALTY_MILESTONES,
  OWNER_LOYALTY_PREVIEW_EVENT,
} from '../utils/loyalty';
import {
  CLIENT_SESSION_CHANGED_EVENT,
  readStoredClientSession,
} from '../utils/clientSession';

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  street: string;
  completedCleans: number;
  tier: number;
  badgeTierLabel: string;
  discountGBP: number;
  isCurrentUser: boolean;
}

interface TopLoyalClientsLeaderboardProps {
  onNavigate?: (page: PageId) => void;
  clientEmail?: string;
  clientPhone?: string;
  isDark?: boolean;
  forceLight?: boolean;
  accentHex?: string;
  cardClassName?: string;
  displayFont?: string;
}

function getTierAccentClasses(tier: number, isDark: boolean): string {
  if (tier >= 46) {
    return isDark ? 'text-fuchsia-300' : 'text-fuchsia-700';
  }
  if (tier >= 31) {
    return isDark ? 'text-cyan-300' : 'text-cyan-700';
  }
  if (tier >= 16) {
    return isDark ? 'text-amber-300' : 'text-amber-700';
  }
  if (tier >= 6) {
    return isDark ? 'text-slate-200' : 'text-slate-700';
  }
  return isDark ? 'text-amber-200' : 'text-amber-900';
}

function renderRankIndicator(rank: number, isDark: boolean) {
  if (rank === 1) {
    return (
      <span
        className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-mono font-extrabold text-xs flex items-center justify-center shrink-0"
        title="Rank #1"
      >
        <Crown className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        className="w-8 h-8 rounded-xl bg-slate-200 text-slate-900 font-mono font-extrabold text-xs flex items-center justify-center shrink-0"
        title="Rank #2"
      >
        <Medal className="w-4 h-4" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        className="w-8 h-8 rounded-xl bg-amber-700 text-white font-mono font-extrabold text-xs flex items-center justify-center shrink-0"
        title="Rank #3"
      >
        <Award className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span
      className={`w-8 h-8 rounded-xl border font-mono font-bold text-xs tabular-nums flex items-center justify-center shrink-0 ${
        isDark
          ? 'bg-slate-800 border-slate-700 text-slate-200'
          : 'bg-slate-100 border-slate-200 text-slate-700'
      }`}
    >
      #{rank}
    </span>
  );
}

export function TopLoyalClientsLeaderboard({
  onNavigate,
  clientEmail,
  clientPhone,
  isDark = false,
  forceLight = false,
  accentHex = '#2563eb',
  cardClassName,
  displayFont,
}: TopLoyalClientsLeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserEntry, setCurrentUserEntry] = useState<LeaderboardEntry | null>(null);
  const [totalRankedClients, setTotalRankedClients] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [ownerPreviewActive, setOwnerPreviewActive] = useState<boolean>(() =>
    isOwnerLoyaltyPreviewActive(),
  );

  const fetchLeaderboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const stored = readStoredClientSession();
      const emailToSend =
        clientEmail ?? (stored?.mode === 'client' ? stored.email : undefined);
      const phoneToSend =
        clientPhone ?? (stored?.mode === 'client' ? stored.phone : undefined);

      const res = await fetch('/api/loyalty/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          emailToSend && phoneToSend
            ? { email: emailToSend, phone: phoneToSend }
            : {},
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not load the loyalty leaderboard.');
      }
      setEntries(Array.isArray(json.leaderboard) ? json.leaderboard : []);
      setCurrentUserEntry(json.currentUserEntry ?? null);
      setTotalRankedClients(
        typeof json.totalRankedClients === 'number' ? json.totalRankedClients : 0,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load the loyalty leaderboard right now.',
      );
    } finally {
      setLoading(false);
    }
  }, [clientEmail, clientPhone]);

  useEffect(() => {
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    const onSessionChange = () => {
      void fetchLeaderboard();
    };
    const onPreviewChange = () => {
      setOwnerPreviewActive(isOwnerLoyaltyPreviewActive());
    };
    window.addEventListener(CLIENT_SESSION_CHANGED_EVENT, onSessionChange);
    window.addEventListener(OWNER_LOYALTY_PREVIEW_EVENT, onPreviewChange);
    return () => {
      window.removeEventListener(CLIENT_SESSION_CHANGED_EVENT, onSessionChange);
      window.removeEventListener(OWNER_LOYALTY_PREVIEW_EVENT, onPreviewChange);
    };
  }, [fetchLeaderboard]);

  const containerClass = cardClassName
    ? `${cardClassName} space-y-5`
    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5';

  const headingClass = isDark
    ? 'text-white'
    : forceLight
      ? 'text-slate-900 dark:text-slate-900'
      : 'text-slate-900 dark:text-white';

  const mutedClass = isDark
    ? 'text-slate-300'
    : forceLight
      ? 'text-slate-600 dark:text-slate-600'
      : 'text-slate-600 dark:text-slate-300';

  const dividerClass = isDark
    ? 'border-slate-700'
    : forceLight
      ? 'border-slate-200 dark:border-slate-200'
      : 'border-slate-200 dark:border-slate-800';

  const rowHoverSurface = isDark
    ? 'bg-slate-800/50 border-slate-700'
    : forceLight
      ? 'bg-slate-50/80 border-slate-200'
      : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700';

  return (
    <section className={containerClass} aria-label="Top Loyal Clients Leaderboard">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p
            className="text-xs font-bold tracking-wide flex items-center gap-1.5"
            style={{ color: isDark ? '#fbbf24' : accentHex }}
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>50-Tier Loyalty Club Standings</span>
          </p>
          <h2
            className={`mt-1 font-display text-xl sm:text-2xl font-extrabold ${headingClass}`}
            style={displayFont ? { fontFamily: displayFont } : undefined}
          >
            Top Loyal Clients
          </h2>
          <p className={`mt-1 text-xs sm:text-sm max-w-2xl ${mutedClass}`}>
            Every completed clean unlocks the next tier (from £0.00 at Tier 1 up to £3.50 off at Tier 50). Climb the board with every booking!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchLeaderboard()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                : forceLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={accentHex ? { backgroundColor: accentHex } : undefined}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Book to Climb</span>
            </button>
          )}
        </div>
      </div>

      {/* Unboxed Tier Milestone Guide */}
      <div
        className={`pt-3 pb-3 border-y ${dividerClass} flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${mutedClass}`}
      >
        <span className={`font-bold ${headingClass}`}>Tiers:</span>
        {LOYALTY_MILESTONES.map((m, idx) => (
          <span key={m.name} className="inline-flex items-center gap-1.5">
            {idx > 0 && <span aria-hidden="true">·</span>}
            <span>
              <strong className={headingClass}>{m.name}</strong> (T{m.minTier}–{m.maxTier},{' '}
              {m.minDiscount}–{m.maxDiscount} off)
            </span>
          </span>
        ))}
      </div>

      {ownerPreviewActive && (
        <p
          className={`text-xs font-semibold px-3.5 py-2.5 rounded-xl border ${
            isDark
              ? 'bg-fuchsia-950/60 border-fuchsia-700 text-fuchsia-100'
              : 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900'
          }`}
        >
          Owner Top-Tier Preview active (Tier 50 · £3.50 off demo — only real completed client bookings are ranked below).
        </p>
      )}

      {loading ? (
        <div className={`py-6 text-sm font-medium ${mutedClass}`}>
          Loading Top Loyal Clients leaderboard...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-800 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchLeaderboard()}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer shrink-0"
          >
            Try Again
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className={`p-6 rounded-2xl border text-center space-y-2 ${rowHoverSurface}`}>
          <p className={`font-display text-base font-extrabold ${headingClass}`}>
            No completed cleans ranked yet
          </p>
          <p className={`text-xs sm:text-sm max-w-md mx-auto ${mutedClass}`}>
            Be the first neighbour on the leaderboard! Once your first clean is completed, you move to Tier 2 (£{getDiscountForTier(2).toFixed(2)} off) and take the #1 spot.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {entries.map((entry) => {
            const tierColor = getTierAccentClasses(entry.tier, isDark);
            return (
              <div
                key={`${entry.rank}-${entry.displayName}-${entry.street}`}
                className={`p-3.5 sm:px-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  entry.isCurrentUser
                    ? isDark
                      ? 'bg-blue-950/70 border-sky-500'
                      : 'bg-sky-50 border-blue-400'
                    : rowHoverSurface
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {renderRankIndicator(entry.rank, isDark)}
                  <div className="min-w-0">
                    <p className={`font-display text-sm sm:text-base font-extrabold truncate ${headingClass}`}>
                      {entry.displayName}
                      {entry.isCurrentUser && (
                        <span className="ml-2 text-xs font-bold text-blue-600 dark:text-sky-300">
                          (You)
                        </span>
                      )}
                    </p>
                    <p className={`text-xs ${mutedClass}`}>
                      {entry.street} ·{' '}
                      <span className={`font-bold ${tierColor}`}>{entry.badgeTierLabel}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 sm:text-right font-mono tabular-nums text-xs sm:text-sm shrink-0 pl-11 sm:pl-0">
                  <div>
                    <span className={`font-extrabold ${headingClass}`}>
                      Tier {entry.tier}
                    </span>
                    <span className={mutedClass}>/50</span>
                  </div>
                  <span className={mutedClass}>
                    {entry.completedCleans}{' '}
                    {entry.completedCleans === 1 ? 'clean' : 'cleans'}
                  </span>
                  <span
                    className={`font-extrabold ${
                      isDark ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    -£{entry.discountGBP.toFixed(2)} off
                  </span>
                </div>
              </div>
            );
          })}

          {currentUserEntry && currentUserEntry.rank > 10 && (
            <div className={`pt-3 mt-3 border-t ${dividerClass} space-y-1.5`}>
              <p className={`text-xs font-bold ${mutedClass}`}>
                Your Position ({totalRankedClients} ranked neighbours)
              </p>
              <div
                className={`p-3.5 sm:px-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isDark
                    ? 'bg-blue-950/70 border-sky-500'
                    : 'bg-sky-50 border-blue-400'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {renderRankIndicator(currentUserEntry.rank, isDark)}
                  <div className="min-w-0">
                    <p className={`font-display text-sm sm:text-base font-extrabold truncate ${headingClass}`}>
                      {currentUserEntry.displayName}{' '}
                      <span className="text-xs font-bold text-blue-600 dark:text-sky-300">
                        (You)
                      </span>
                    </p>
                    <p className={`text-xs ${mutedClass}`}>
                      {currentUserEntry.street} · {currentUserEntry.badgeTierLabel}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 font-mono tabular-nums text-xs sm:text-sm shrink-0 pl-11 sm:pl-0">
                  <span className={`font-extrabold ${headingClass}`}>
                    Tier {currentUserEntry.tier}/50
                  </span>
                  <span className={mutedClass}>
                    {currentUserEntry.completedCleans}{' '}
                    {currentUserEntry.completedCleans === 1 ? 'clean' : 'cleans'}
                  </span>
                  <span
                    className={`font-extrabold ${
                      isDark ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
                    -£{currentUserEntry.discountGBP.toFixed(2)} off
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
