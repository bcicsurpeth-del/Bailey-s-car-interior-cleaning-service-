import { useEffect, useRef, useState } from 'react';
import { Bell, X, XCircle } from 'lucide-react';
import { collection, limit, onSnapshot, query, where } from '@firebase/firestore';
import { db } from '../firebase';
import { formatFriendlyDate } from '../utils/bookingSchedule';
import {
  addOwnerLiveAlert,
  LiveOwnerAlert,
  OWNER_AUTH_EVENT,
  OWNER_BOOKINGS_CHANGED_EVENT,
  OWNER_SESSION_KEY,
  playOwnerAlertChime,
} from '../utils/smsNotify';
import { PageId } from '../data/baileyData';

interface OwnerLiveAlertsBannerProps {
  onNavigate: (page: PageId) => void;
}

function readOwnerUnlocked(): boolean {
  try {
    return sessionStorage.getItem(OWNER_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function OwnerLiveAlertsBanner({ onNavigate }: OwnerLiveAlertsBannerProps) {
  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(readOwnerUnlocked);
  const [toastAlert, setToastAlert] = useState<LiveOwnerAlert | null>(null);
  const initializedRef = useRef(false);
  const statusMapRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const syncAuth = () => {
      setOwnerUnlocked(readOwnerUnlocked());
    };
    window.addEventListener(OWNER_AUTH_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(OWNER_AUTH_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  useEffect(() => {
    if (!ownerUnlocked) {
      initializedRef.current = false;
      statusMapRef.current.clear();
      return;
    }

    const bookingsQ = query(
      collection(db, 'bookings'),
      where('status', 'in', ['confirmed', 'cancelled']),
      limit(50),
    );

    const unsub = onSnapshot(
      bookingsQ,
      (snap) => {
        if (!initializedRef.current) {
          initializedRef.current = true;
          const next = new Map<string, string>();
          for (const d of snap.docs) {
            const dData = d.data();
            const st = dData.status === 'cancelled' ? 'cancelled' : 'confirmed';
            const paySt =
              typeof dData.paymentStatus === 'string' ? dData.paymentStatus : 'awaiting_payment';
            next.set(d.id, `${st}::${paySt}`);
          }
          statusMapRef.current = next;
          return;
        }

        let changed = false;
        for (const d of snap.docs) {
          const data = d.data();
          const st = data.status === 'cancelled' ? 'cancelled' : 'confirmed';
          const paySt =
            typeof data.paymentStatus === 'string' ? data.paymentStatus : 'awaiting_payment';
          const composite = `${st}::${paySt}`;
          const prevComposite = statusMapRef.current.get(d.id);
          const [prevSt, prevPaySt] = prevComposite ? prevComposite.split('::') : ['', ''];
          const name = typeof data.name === 'string' ? data.name : 'Client';
          const date = typeof data.date === 'string' ? data.date : '';
          const startTime = typeof data.startTime === 'string' ? data.startTime : '';
          const houseNumber = typeof data.houseNumber === 'string' ? data.houseNumber : '';
          const street = typeof data.street === 'string' ? data.street : '';
          const priceGBP = typeof data.priceGBP === 'number' ? data.priceGBP : 5;
          const payRef = typeof data.paymentReference === 'string' ? data.paymentReference : '';

          if (!prevSt && st === 'confirmed') {
            changed = true;
            const alert = addOwnerLiveAlert(
              'booked',
              `New Provisional Booking: ${name}`,
              `${formatFriendlyDate(date)} at ${startTime} · ${houseNumber} ${street} (£${priceGBP} · Needs your confirm)`.trim(),
            );
            setToastAlert(alert);
            playOwnerAlertChime();
          } else if (prevSt === 'confirmed' && st === 'cancelled') {
            changed = true;
            const alert = addOwnerLiveAlert(
              'cancelled',
              `Booking Cancelled: ${name}`,
              `${formatFriendlyDate(date)} at ${startTime} · ${houseNumber} ${street}`.trim(),
            );
            setToastAlert(alert);
            playOwnerAlertChime();
          } else if (
            st === 'confirmed' &&
            prevPaySt &&
            prevPaySt !== 'pending_owner_confirm' &&
            paySt === 'pending_owner_confirm'
          ) {
            changed = true;
            const alert = addOwnerLiveAlert(
              'booked',
              `Confirm Payment: ${name}`,
              `Client submitted £${priceGBP} payment${payRef ? ` (Ref ${payRef})` : ''} — confirm in Owner Log In to email them!`,
            );
            setToastAlert(alert);
            playOwnerAlertChime();
          } else if (prevComposite !== composite) {
            changed = true;
          }
          statusMapRef.current.set(d.id, composite);
        }
        if (changed) {
          window.dispatchEvent(new Event(OWNER_BOOKINGS_CHANGED_EVENT));
        }
      },
      () => {
        // Ignore transient listener errors in global banner
      },
    );

    return () => unsub();
  }, [ownerUnlocked]);

  useEffect(() => {
    if (!toastAlert) return;
    const timer = setTimeout(() => setToastAlert(null), 12000);
    return () => clearTimeout(timer);
  }, [toastAlert]);

  if (!ownerUnlocked || !toastAlert) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100vw-2rem)]"
    >
      <div
        className={`rounded-2xl border-2 p-4 shadow-xl backdrop-blur-md flex items-start gap-3 ${
          toastAlert.kind === 'cancelled'
            ? 'bg-rose-50/95 border-rose-400 text-rose-950'
            : 'bg-emerald-50/95 border-emerald-400 text-emerald-950'
        }`}
      >
        {toastAlert.kind === 'cancelled' ? (
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        ) : (
          <Bell className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-display text-sm font-extrabold">{toastAlert.title}</p>
          <p className="text-xs mt-0.5 break-words">{toastAlert.body}</p>
          <button
            type="button"
            onClick={() => {
              setToastAlert(null);
              onNavigate('owner-login');
            }}
            className="mt-2 text-xs font-bold underline cursor-pointer"
          >
            View in Owner Log In →
          </button>
        </div>
        <button
          type="button"
          onClick={() => setToastAlert(null)}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
