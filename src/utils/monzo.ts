export type PaymentStatus = 'awaiting_payment' | 'pending_owner_confirm' | 'paid';
export type PaymentMethod = 'stripe_card' | 'bank_transfer' | 'monzo';

/**
 * Strictly extracts a Monzo.me handle OR full Monzo Under 16s / pay.monzo.com payment link path.
 */
export function normalizeMonzoLinkInput(rawInput?: string | null): string {
  if (typeof rawInput !== 'string') return '';
  const candidate = rawInput.trim().replace(/\s+/g, '');
  if (!candidate) return '';

  if (
    /^https?:\/\//i.test(candidate) ||
    /^monzo\.me\//i.test(candidate) ||
    /^www\.monzo\.me\//i.test(candidate) ||
    /^pay\.monzo\.com\//i.test(candidate)
  ) {
    const withScheme = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    try {
      const parsed = new URL(withScheme);
      const host = parsed.hostname.toLowerCase();
      if (host !== 'monzo.me' && host !== 'www.monzo.me' && host !== 'pay.monzo.com') {
        return '';
      }
      const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
      if (!cleanPath || cleanPath.length > 220) {
        return '';
      }
      if (!/^[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/.test(cleanPath)) {
        return '';
      }
      const canonicalHost = host === 'www.monzo.me' ? 'monzo.me' : host;
      const safeSearch =
        parsed.search && parsed.search.length <= 120 ? parsed.search : '';
      return `https://${canonicalHost}/${cleanPath}${safeSearch}`.slice(0, 260);
    } catch {
      return '';
    }
  }

  const handle = candidate.replace(/^@+/, '').split('/')[0] ?? '';
  if (!/^[a-zA-Z0-9._-]{2,64}$/.test(handle)) {
    return '';
  }
  return `https://monzo.me/${handle}`;
}

export function parseMonzoHandle(rawInput?: string | null): string {
  const normalized = normalizeMonzoLinkInput(rawInput);
  if (!normalized) return '';
  try {
    const parsed = new URL(normalized);
    if (parsed.hostname === 'pay.monzo.com') {
      return parsed.pathname.replace(/^\/+|\/+$/g, '');
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments[0] ?? '';
  } catch {
    return '';
  }
}

export function hasValidMonzoLink(rawInput?: string | null): boolean {
  return normalizeMonzoLinkInput(rawInput).length > 0;
}

export function buildMonzoPayUrl(
  rawInput: string | null | undefined,
  amountGBP: number,
  reference: string,
): string | null {
  const normalized = normalizeMonzoLinkInput(rawInput);
  if (!normalized) return null;

  try {
    const parsed = new URL(normalized);
    const segments = parsed.pathname.split('/').filter(Boolean);
    // For pay.monzo.com or multi-segment/payment-token links (like Monzo Under 16s links),
    // preserve the exact secure payment link URL untouched so tokens aren't broken.
    if (
      parsed.hostname === 'pay.monzo.com' ||
      segments.length !== 1 ||
      parsed.search.length > 0
    ) {
      return normalized;
    }

    const handle = segments[0];
    const safeAmount = Math.max(
      1,
      Math.min(500, Number.isFinite(Number(amountGBP)) ? Number(amountGBP) : 10),
    );
    const amountStr = safeAmount.toFixed(2);
    const cleanRef = (reference || 'Car Clean').trim().slice(0, 40);
    return `https://monzo.me/${encodeURIComponent(handle)}/${amountStr}?d=${encodeURIComponent(cleanRef)}`;
  } catch {
    return null;
  }
}

/**
 * Normalizes a UK 6-digit sort code into `XX-XX-XX`, or returns `''` if invalid.
 */
export function normalizeSortCode(rawInput?: string | null): string {
  if (typeof rawInput !== 'string') return '';
  const digits = rawInput.replace(/\D/g, '').slice(0, 6);
  if (digits.length !== 6) return '';
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4, 6)}`;
}

/**
 * Formats a sort code smoothly while typing (e.g., `04-00-04`).
 */
export function formatSortCodeTyping(rawInput: string): string {
  const digits = rawInput.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

export function isValidSortCode(rawInput?: string | null): boolean {
  return normalizeSortCode(rawInput).length === 8;
}

/**
 * Normalizes a UK 8-digit bank account number, or returns `''` if invalid.
 */
export function normalizeAccountNumber(rawInput?: string | null): string {
  if (typeof rawInput !== 'string') return '';
  const digits = rawInput.replace(/\D/g, '').slice(0, 8);
  return digits.length === 8 ? digits : '';
}

export function formatAccountNumberTyping(rawInput: string): string {
  return rawInput.replace(/\D/g, '').slice(0, 8);
}

export function isValidAccountNumber(rawInput?: string | null): boolean {
  return normalizeAccountNumber(rawInput).length === 8;
}

export function hasValidBankTransferDetails(cfg: {
  bankAccountName?: string | null;
  bankSortCode?: string | null;
  bankAccountNumber?: string | null;
}): boolean {
  const name = typeof cfg.bankAccountName === 'string' ? cfg.bankAccountName.trim() : '';
  return (
    name.length >= 2 &&
    isValidSortCode(cfg.bankSortCode) &&
    isValidAccountNumber(cfg.bankAccountNumber)
  );
}

export function maskSortCode(rawInput?: string | null): string {
  const norm = normalizeSortCode(rawInput);
  if (!norm) return '';
  return `••-••-${norm.slice(-2)}`;
}

export function maskAccountNumber(rawInput?: string | null): string {
  const norm = normalizeAccountNumber(rawInput);
  if (!norm) return '';
  return `••••${norm.slice(-4)}`;
}

export function formatPaymentMethodLabel(method?: string | null): string {
  if (method === 'bank_transfer') return 'UK Bank Transfer';
  if (method === 'stripe_card') return 'Online Payment';
  return 'Monzo.me';
}

/**
 * Generates a short human-friendly payment reference like BC-4K8P
 * derived from the booking ID so clients can copy/paste it in one tap.
 */
export function generatePaymentReference(bookingId?: string): string {
  const src = (bookingId || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (src.length >= 6) {
    let hash = 0;
    for (let i = 0; i < src.length; i += 1) {
      hash = (hash * 31 + src.charCodeAt(i)) >>> 0;
    }
    const suffix = hash.toString(36).toUpperCase().padStart(4, '0').slice(-4);
    const tail = src.slice(-2);
    return `BC-${tail}${suffix}`.slice(0, 9);
  }
  const rand = Math.random()
    .toString(36)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5)
    .padEnd(5, 'X');
  return `BC-${rand}`;
}

export function normalizePaymentStatus(raw: unknown): PaymentStatus {
  if (raw === 'paid') return 'paid';
  if (raw === 'pending_owner_confirm') return 'pending_owner_confirm';
  return 'awaiting_payment';
}

export function formatPaymentStatusLabel(
  status: PaymentStatus,
  overrides?: {
    awaitingLabel?: string;
    waitingConfirmLabel?: string;
    paidLabel?: string;
  },
): string {
  if (status === 'paid') {
    return overrides?.paidLabel || 'Paid & Officially Confirmed';
  }
  if (status === 'pending_owner_confirm') {
    return overrides?.waitingConfirmLabel || 'Not Confirmed Yet — Waiting for Bailey';
  }
  return overrides?.awaitingLabel || 'Unconfirmed — Pending Payment';
}
