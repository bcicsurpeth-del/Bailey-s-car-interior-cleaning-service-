import { OWNER_SESSION_KEY } from './smsNotify.ts';

export const OWNER_LOYALTY_PREVIEW_KEY = 'bailey_owner_loyalty_preview_v1';
export const OWNER_LOYALTY_PREVIEW_EVENT = 'bailey-owner-loyalty-preview-changed';

export interface LoyaltyTierInfo {
  tier: number; // 1 to 50
  badgeTierLabel: string; // e.g. 'Gold Master'
  badgeName: string; // e.g. 'Gold Master (Tier 16 / 50)'
  badgeColor: string;
  completedCleanings: number;
  discountGBP: number; // tier * 0.05
  nextTierCleaningsNeeded: number; // 1 until tier 50, then 0
  isOwnerPreview?: boolean;
}

export interface RawCompletedClean {
  id: string;
  date: string;
  startTime: string;
  service: string;
  durationMinutes: number;
  priceGBP: number;
}

export interface CompletedCleanRecord extends RawCompletedClean {
  standardPriceGBP: number;
  tierAtVisit: number;
  loyaltyDiscountValueGBP: number;
  actualCheckoutSavingsGBP: number;
  earnedBackGBP: number;
}

export interface LoyaltySummaryStats {
  tierInfo: LoyaltyTierInfo;
  totalCompletedCleans: number;
  totalSavingsToDateGBP: number;
  totalActualCheckoutSavingsGBP: number;
  totalTierValueEarnedBackGBP: number;
  totalPaidGBP: number;
  totalStandardValueGBP: number;
  nextCleanDiscountGBP: number;
  maxPossibleDiscountGBP: number;
  isOwnerPreview: boolean;
  checkedEmail: string;
  checkedName: string;
  history: CompletedCleanRecord[];
}

export function isOwnerLoyaltyPreviewActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      sessionStorage.getItem(OWNER_SESSION_KEY) === 'true' &&
      sessionStorage.getItem(OWNER_LOYALTY_PREVIEW_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

export function setOwnerLoyaltyPreviewActive(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (active && sessionStorage.getItem(OWNER_SESSION_KEY) === 'true') {
      sessionStorage.setItem(OWNER_LOYALTY_PREVIEW_KEY, 'true');
    } else {
      sessionStorage.removeItem(OWNER_LOYALTY_PREVIEW_KEY);
    }
    window.dispatchEvent(new Event(OWNER_LOYALTY_PREVIEW_EVENT));
  } catch {
    // Ignore storage issues
  }
}

export const MIN_LOYALTY_TIER = 1;
export const MAX_LOYALTY_TIER = 50;
export const MIN_LOYALTY_DISCOUNT_GBP = 0;
export const MAX_LOYALTY_DISCOUNT_GBP = 3.5;

export function getDiscountForTier(tier: number): number {
  const clamped = Math.min(MAX_LOYALTY_TIER, Math.max(MIN_LOYALTY_TIER, Math.round(tier)));
  if (clamped <= MIN_LOYALTY_TIER) return MIN_LOYALTY_DISCOUNT_GBP;
  if (clamped >= MAX_LOYALTY_TIER) return MAX_LOYALTY_DISCOUNT_GBP;
  const fraction = (clamped - MIN_LOYALTY_TIER) / (MAX_LOYALTY_TIER - MIN_LOYALTY_TIER);
  return Number((fraction * MAX_LOYALTY_DISCOUNT_GBP).toFixed(2));
}

export function getTierInfo(
  completedCleanings: number,
  isOwnerPreview = false,
): LoyaltyTierInfo {
  const cleanings = isOwnerPreview ? 49 : Math.max(0, completedCleanings);
  const tier = Math.min(MAX_LOYALTY_TIER, Math.max(MIN_LOYALTY_TIER, cleanings + 1));
  const discountGBP = getDiscountForTier(tier);

  let badgeTierLabel = 'Bronze Starter';
  let badgeColor =
    'from-amber-800 via-amber-700 to-yellow-900 border-amber-600 text-amber-100';

  if (tier >= 46) {
    badgeTierLabel = 'Master Legend';
    badgeColor =
      'from-purple-600 via-fuchsia-600 to-pink-600 border-fuchsia-400 text-white';
  } else if (tier >= 31) {
    badgeTierLabel = 'Titanium Elite';
    badgeColor =
      'from-cyan-600 via-teal-500 to-blue-600 border-cyan-400 text-white';
  } else if (tier >= 16) {
    badgeTierLabel = 'Gold Master';
    badgeColor =
      'from-amber-400 via-yellow-400 to-orange-500 border-amber-300 text-slate-950';
  } else if (tier >= 6) {
    badgeTierLabel = 'Silver Pro';
    badgeColor =
      'from-slate-300 via-slate-200 to-slate-400 border-slate-300 text-slate-950';
  }

  const badgeName = `${badgeTierLabel} (Tier ${tier} / 50)`;
  const nextTierCleaningsNeeded = tier >= MAX_LOYALTY_TIER ? 0 : 1;

  return {
    tier,
    badgeTierLabel,
    badgeName,
    badgeColor,
    completedCleanings: cleanings,
    discountGBP,
    nextTierCleaningsNeeded,
    isOwnerPreview,
  };
}

export const LOYALTY_MILESTONES: readonly {
  name: string;
  minTier: number;
  maxTier: number;
  minDiscount: string;
  maxDiscount: string;
}[] = [
  {
    name: 'Bronze Starter',
    minTier: 1,
    maxTier: 5,
    minDiscount: `£${getDiscountForTier(1).toFixed(2)}`,
    maxDiscount: `£${getDiscountForTier(5).toFixed(2)}`,
  },
  {
    name: 'Silver Pro',
    minTier: 6,
    maxTier: 15,
    minDiscount: `£${getDiscountForTier(6).toFixed(2)}`,
    maxDiscount: `£${getDiscountForTier(15).toFixed(2)}`,
  },
  {
    name: 'Gold Master',
    minTier: 16,
    maxTier: 30,
    minDiscount: `£${getDiscountForTier(16).toFixed(2)}`,
    maxDiscount: `£${getDiscountForTier(30).toFixed(2)}`,
  },
  {
    name: 'Titanium Elite',
    minTier: 31,
    maxTier: 45,
    minDiscount: `£${getDiscountForTier(31).toFixed(2)}`,
    maxDiscount: `£${getDiscountForTier(45).toFixed(2)}`,
  },
  {
    name: 'Master Legend',
    minTier: 46,
    maxTier: 50,
    minDiscount: `£${getDiscountForTier(46).toFixed(2)}`,
    maxDiscount: `£${getDiscountForTier(50).toFixed(2)}`,
  },
];

export function buildOwnerPreviewRecords(
  basicGBP = 10,
  deepGBP = 15,
): RawCompletedClean[] {
  const records: RawCompletedClean[] = [];
  const baseDate = new Date(2025, 0, 5);
  for (let i = 0; i < 49; i++) {
    const visitDate = new Date(baseDate.getTime() + i * 7 * 86_400_000);
    const iso = visitDate.toISOString().slice(0, 10);
    const isDeep = i % 2 === 0;
    const standard = isDeep ? deepGBP : basicGBP;
    const tierAtVisit = Math.min(MAX_LOYALTY_TIER, i + 1);
    const discount = getDiscountForTier(tierAtVisit);
    const paid = Math.max(0.05, Number((standard - discount).toFixed(2)));
    records.push({
      id: `owner-preview-${i + 1}`,
      date: iso,
      startTime: isDeep ? '10:00' : '14:00',
      service: isDeep
        ? `180 Minute Deep Clean (Preview Visit #${i + 1})`
        : `120 Minute Light Clean (Preview Visit #${i + 1})`,
      durationMinutes: isDeep ? 180 : 120,
      priceGBP: paid,
    });
  }
  return records;
}

export function calculateLoyaltySummary(
  records: RawCompletedClean[],
  options: {
    basicGBP?: number;
    deepGBP?: number;
    isOwnerPreview?: boolean;
    checkedEmail?: string;
    checkedName?: string;
  } = {},
): LoyaltySummaryStats {
  const basicGBP = options.basicGBP ?? 10;
  const deepGBP = options.deepGBP ?? 15;
  const isOwnerPreview = Boolean(options.isOwnerPreview);
  const checkedEmail = options.checkedEmail ?? '';
  const checkedName = options.checkedName ?? '';

  const effectiveRecords = isOwnerPreview
    ? buildOwnerPreviewRecords(basicGBP, deepGBP)
    : records;

  const sorted = [...effectiveRecords].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );

  let totalActualCheckoutSavingsGBP = 0;
  let totalTierValueEarnedBackGBP = 0;
  let totalSavingsToDateGBP = 0;
  let totalPaidGBP = 0;
  let totalStandardValueGBP = 0;

  const history: CompletedCleanRecord[] = sorted.map((rec, idx) => {
    const tierAtVisit = Math.min(MAX_LOYALTY_TIER, idx + 1);
    const loyaltyDiscountValueGBP = getDiscountForTier(tierAtVisit);
    const standardPriceGBP = rec.durationMinutes >= 150 ? deepGBP : basicGBP;
    const actualCheckoutSavingsGBP = Math.max(
      0,
      Number((standardPriceGBP - rec.priceGBP).toFixed(2)),
    );
    const earnedBackGBP = Math.max(
      actualCheckoutSavingsGBP,
      loyaltyDiscountValueGBP,
    );

    totalActualCheckoutSavingsGBP = Number(
      (totalActualCheckoutSavingsGBP + actualCheckoutSavingsGBP).toFixed(2),
    );
    totalTierValueEarnedBackGBP = Number(
      (totalTierValueEarnedBackGBP + loyaltyDiscountValueGBP).toFixed(2),
    );
    totalSavingsToDateGBP = Number(
      (totalSavingsToDateGBP + earnedBackGBP).toFixed(2),
    );
    totalPaidGBP = Number((totalPaidGBP + rec.priceGBP).toFixed(2));
    totalStandardValueGBP = Number(
      (totalStandardValueGBP + standardPriceGBP).toFixed(2),
    );

    return {
      ...rec,
      standardPriceGBP,
      tierAtVisit,
      loyaltyDiscountValueGBP,
      actualCheckoutSavingsGBP,
      earnedBackGBP,
    };
  });

  const tierInfo = getTierInfo(history.length, isOwnerPreview);
  const nextCleanDiscountGBP = tierInfo.discountGBP;

  return {
    tierInfo,
    totalCompletedCleans: history.length,
    totalSavingsToDateGBP,
    totalActualCheckoutSavingsGBP,
    totalTierValueEarnedBackGBP,
    totalPaidGBP,
    totalStandardValueGBP,
    nextCleanDiscountGBP,
    maxPossibleDiscountGBP: MAX_LOYALTY_DISCOUNT_GBP,
    isOwnerPreview,
    checkedEmail: isOwnerPreview ? 'owner-preview@demo.local' : checkedEmail,
    checkedName: isOwnerPreview ? 'Bailey (Owner Preview)' : checkedName,
    history: history.reverse(), // Most recent first for display
  };
}
