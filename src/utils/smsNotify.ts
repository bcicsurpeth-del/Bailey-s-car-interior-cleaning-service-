import { formatFriendlyDate } from './bookingSchedule.ts';

export const OWNER_SESSION_KEY = 'bailey_owner_unlocked_v1';
const OWNER_ALERTS_STORAGE_KEY = 'bailey_owner_alerts_v1';
export const OWNER_AUTH_EVENT = 'bailey-owner-auth-changed';
export const OWNER_ALERTS_EVENT = 'bailey-owner-alerts-changed';
export const OWNER_BOOKINGS_CHANGED_EVENT = 'bailey-bookings-changed';

export interface LiveOwnerAlert {
  id: string;
  kind: 'booked' | 'cancelled';
  title: string;
  body: string;
  timeLabel: string;
}

export interface BookingNotifyDetails {
  name: string;
  date: string;
  startTime: string;
  houseNumber: string;
  streetName: string;
  carMakeModel: string;
  serviceLabel: string;
  priceGBP: number;
  paymentReference?: string;
}

export interface CancelNotifyDetails {
  name: string;
  date: string;
  startTime: string;
  houseNumber: string;
  streetName: string;
  carMakeModel: string;
}

export function buildBookingMessageText(details: BookingNotifyDetails): string {
  const friendlyDate = formatFriendlyDate(details.date);
  const refPart = details.paymentReference ? ` · Ref: ${details.paymentReference}` : '';
  return [
    'Hi Bailey! New car clean booked:',
    `• Name: ${details.name}`,
    `• When: ${friendlyDate} at ${details.startTime}`,
    `• Where: ${details.houseNumber} ${details.streetName}`,
    `• Car: ${details.carMakeModel}`,
    `• Service: ${details.serviceLabel} (£${details.priceGBP} online${refPart})`,
  ].join('\n');
}

export function buildPaymentRequestMessage(details: {
  name: string;
  date: string;
  startTime: string;
  priceGBP: number;
  paymentReference: string;
}): string {
  const friendlyDate = formatFriendlyDate(details.date);
  return [
    `Hi Bailey! I just booked a car clean (${friendlyDate} at ${details.startTime}) for £${details.priceGBP}.`,
    `Please send your Monzo.me payment link so I can pay £${details.priceGBP}.`,
    `• Name: ${details.name}`,
    `• Payment Reference: ${details.paymentReference}`,
  ].join('\n');
}

export function buildMonzoLinkRequestEmailHref(
  ownerEmail: string,
  details: {
    name: string;
    date: string;
    startTime: string;
    priceGBP: number;
    paymentReference: string;
  },
): string {
  const subject = `Monzo.me Payment Link Request — Ref ${details.paymentReference}`;
  return `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    buildPaymentRequestMessage(details),
  )}`;
}

export function buildCancelMessageText(details: CancelNotifyDetails): string {
  const friendlyDate = formatFriendlyDate(details.date);
  return [
    'Hi Bailey, just letting you know I cancelled my booking:',
    `• Name: ${details.name}`,
    `• Slot: ${friendlyDate} at ${details.startTime}`,
    `• Address: ${details.houseNumber} ${details.streetName}`,
    `• Car: ${details.carMakeModel}`,
  ].join('\n');
}

export function buildNotifyEmailHref(
  ownerEmail: string,
  subject: string,
  messageText: string,
): string {
  return `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    messageText,
  )}`;
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function playOwnerAlertChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const notes = [587.33, 880, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.13;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Ignore audio restrictions
  }
}

export function readOwnerLiveAlerts(): LiveOwnerAlert[] {
  try {
    const raw = sessionStorage.getItem(OWNER_ALERTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LiveOwnerAlert[]) : [];
  } catch {
    return [];
  }
}

export function clearOwnerLiveAlerts() {
  try {
    sessionStorage.removeItem(OWNER_ALERTS_STORAGE_KEY);
    window.dispatchEvent(new Event(OWNER_ALERTS_EVENT));
  } catch {
    // Ignore storage issues
  }
}

export function addOwnerLiveAlert(
  kind: 'booked' | 'cancelled',
  title: string,
  body: string,
): LiveOwnerAlert {
  const timeLabel = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
  const nextAlert: LiveOwnerAlert = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    title,
    body,
    timeLabel,
  };
  try {
    const existing = readOwnerLiveAlerts();
    const updated = [nextAlert, ...existing.slice(0, 11)];
    sessionStorage.setItem(OWNER_ALERTS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(OWNER_ALERTS_EVENT));
  } catch {
    // Ignore storage issues
  }
  return nextAlert;
}

export function notifyOwnerAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OWNER_AUTH_EVENT));
  }
}

export async function dispatchBookingEventPush(
  type: 'booked' | 'cancelled',
  bookingId: string,
): Promise<void> {
  try {
    await fetch('/api/notifications/booking-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, bookingId }),
    });
  } catch {
    // Non-blocking background push trigger
  }
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function detectDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Owner Browser';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android Phone';
  if (/Mac/i.test(ua)) return 'Mac Browser';
  if (/Windows/i.test(ua)) return 'Windows Browser';
  return 'Owner Browser';
}

export async function getActivePushSubscription(): Promise<PushSubscription | null> {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    if (!reg) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeOwnerDevicePush(ownerPassword: string): Promise<{
  ok: boolean;
  message: string;
}> {
  if (typeof window === 'undefined') {
    return { ok: false, message: 'Not running in a browser.' };
  }
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return {
      ok: false,
      message:
        'This browser does not support Web Push notifications. On iPhone Safari, tap Share -> Add to Home Screen first, then open it from your Home Screen.',
    };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    if (isRunningInIframe()) {
      return {
        ok: false,
        message:
          'Browser notification prompts are blocked inside the embedded preview window. Tap "Open in Full Browser Tab" below, then enable alerts there.',
      };
    }
    return {
      ok: false,
      message:
        'Notifications are blocked in your browser site settings. Allow notifications for this site in your browser settings and try again.',
    };
  }

  try {
    const keyRes = await fetch('/api/push/vapid-public-key');
    const keyJson = await keyRes.json();
    if (!keyRes.ok || typeof keyJson?.publicKey !== 'string') {
      throw new Error('Could not fetch push key from server.');
    }

    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey),
      });
    }

    const saveRes = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerPassword}`,
      },
      body: JSON.stringify({
        password: ownerPassword,
        subscription: sub.toJSON(),
        deviceLabel: detectDeviceLabel(),
      }),
    });
    const saveJson = await saveRes.json();
    if (!saveRes.ok) {
      throw new Error(saveJson?.error || 'Could not save device subscription.');
    }
    return {
      ok: true,
      message: `Push notifications enabled on this ${detectDeviceLabel()}! You will now be notified whenever anyone books or cancels.`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not enable push alerts right now.',
    };
  }
}

export async function unsubscribeOwnerDevicePush(ownerPassword: string): Promise<boolean> {
  try {
    const sub = await getActivePushSubscription();
    if (!sub) return true;
    await fetch('/api/push/unsubscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerPassword}`,
      },
      body: JSON.stringify({
        password: ownerPassword,
        endpoint: sub.endpoint,
      }),
    }).catch(() => {});
    await sub.unsubscribe().catch(() => {});
    return true;
  } catch {
    return false;
  }
}
