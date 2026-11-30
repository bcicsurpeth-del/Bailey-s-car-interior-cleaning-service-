import { notifyOwnerAuthChanged, OWNER_SESSION_KEY } from './smsNotify';
import { setOwnerLoyaltyPreviewActive } from './loyalty';
import { getOwnerToken, setOwnerToken } from './ownerAuthMemory';

export const CLIENT_SESSION_KEY = 'bailey_client_session_v1';
export const ENTRY_GATE_DONE_KEY = 'bailey_entry_account_done_v1';
export const CLIENT_SESSION_CHANGED_EVENT = 'bailey-client-session-changed';

export interface VerifiedClientSession {
  mode: 'client';
  email: string;
  phone: string;
  name?: string;
}

export interface OwnerBypassSession {
  mode: 'owner';
  ownerToken: string;
}

export type StoredClientSession = VerifiedClientSession | OwnerBypassSession;

export function notifyClientSessionChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CLIENT_SESSION_CHANGED_EVENT));
  }
}

export function normalizePhoneForMatch(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0044') && digits.length >= 13) return `0${digits.slice(4)}`;
  if (digits.startsWith('44') && digits.length >= 11) return `0${digits.slice(2)}`;
  return digits;
}

export function readStoredClientSession(): StoredClientSession | null {
  if (typeof window === 'undefined') return null;
  const memToken = getOwnerToken();
  if (memToken) {
    return { mode: 'owner', ownerToken: memToken };
  }
  try {
    const raw = sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.email === 'string' && typeof parsed.phone === 'string') {
      return {
        mode: 'client',
        email: parsed.email,
        phone: parsed.phone,
        name: typeof parsed.name === 'string' ? parsed.name : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveVerifiedClientSession(session: VerifiedClientSession): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(CLIENT_SESSION_KEY, JSON.stringify(session));
    sessionStorage.setItem(ENTRY_GATE_DONE_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
  notifyClientSessionChanged();
}

export function saveOwnerBypassFromEntry(
  ownerToken: string,
  enableTopTierPreview = false,
): void {
  if (typeof window === 'undefined') return;
  setOwnerToken(ownerToken);
  try {
    sessionStorage.setItem(OWNER_SESSION_KEY, 'true');
    sessionStorage.removeItem(CLIENT_SESSION_KEY);
    sessionStorage.setItem(ENTRY_GATE_DONE_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
  notifyOwnerAuthChanged();
  setOwnerLoyaltyPreviewActive(enableTopTierPreview);
  notifyClientSessionChanged();
}

export function clearClientSession(keepEntryDone = true): void {
  if (typeof window === 'undefined') return;
  setOwnerToken(null);
  try {
    sessionStorage.removeItem(CLIENT_SESSION_KEY);
    if (keepEntryDone) {
      sessionStorage.setItem(ENTRY_GATE_DONE_KEY, 'true');
    }
  } catch {
    // Ignore storage errors
  }
  notifyClientSessionChanged();
}

export function markEntryGateDone(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(ENTRY_GATE_DONE_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
}

export function isEntryGateDone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (sessionStorage.getItem(ENTRY_GATE_DONE_KEY) === 'true') return true;
    if (sessionStorage.getItem(OWNER_SESSION_KEY) === 'true') return true;
    if (readStoredClientSession() !== null) return true;
    return false;
  } catch {
    return false;
  }
}
