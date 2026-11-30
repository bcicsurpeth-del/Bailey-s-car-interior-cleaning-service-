import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Car,
  Clock,
  KeyRound,
  MapPin,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { formatFriendlyDate } from '../utils/bookingSchedule';
import {
  buildCancelMessageText,
  buildNotifyEmailHref,
} from '../utils/smsNotify';
import { NotifyOwnerActions } from '../components/NotifyOwnerActions';
import { useSiteContent } from '../context/SiteContentContext';
import {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  generatePaymentReference,
  normalizePaymentStatus,
  type PaymentStatus,
} from '../utils/monzo';
import { InAppPaymentBox } from '../components/InAppPaymentBox';

interface ManageBookingPageProps {
  onNavigate: (page: PageId) => void;
}

interface ManagedBooking {
  id: string;
  name: string;
  houseNumber: string;
  street: string;
  carMakeModel: string;
  service: string;
  durationMinutes: number;
  priceGBP: number;
  date: string;
  startTime: string;
  status: 'confirmed' | 'cancelled';
  paymentMethod?: string;
  paymentStatus?: PaymentStatus;
  paymentReference?: string;
}

function getBookingParamsFromUrl(): { id: string; token: string } {
  if (typeof window === 'undefined') return { id: '', token: '' };
  const hashParts = window.location.hash.split('?');
  const hashQuery = hashParts.length > 1 ? hashParts.slice(1).join('?') : '';
  const searchQuery = window.location.search.replace(/^\?/, '');
  const params = new URLSearchParams(hashQuery || searchQuery);
  return {
    id: params.get('id')?.trim() || '',
    token: params.get('token')?.trim() || '',
  };
}

export function ManageBookingPage({ onNavigate }: ManageBookingPageProps) {
  const { siteContent } = useSiteContent();
  const [{ id, token }] = useState(() => getBookingParamsFromUrl());

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [booking, setBooking] = useState<ManagedBooking | null>(null);

  const [mode, setMode] = useState<'overview' | 'confirm-cancel'>('overview');
  const [busyCancel, setBusyCancel] = useState(false);
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!id || !token) {
      setLoadError('This booking link is missing its booking ID or security token.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await fetch(
          `/api/bookings/lookup?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`,
        );
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || 'Could not load this booking.');
        }
        if (cancelled) return;
        setBooking(json.booking as ManagedBooking);
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load your booking details.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id, token]);

  const handleConfirmCancel = async () => {
    if (!booking) return;
    setActionError('');
    setBusyCancel(true);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: booking.id, token }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not cancel this booking.');
      }
      setBooking((prev) => (prev ? { ...prev, status: 'cancelled' } : prev));
      setMode('overview');
      setSuccessMessage(
        'Your booking has been cancelled and your slot is now open for other neighbours.',
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not cancel booking.');
    } finally {
      setBusyCancel(false);
    }
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-2xl mx-auto px-5 sm:px-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>{siteContent.pageHeaders.manageBookingKicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.pageHeaders.manageBookingTitleStart}{' '}
            <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">
              {siteContent.pageHeaders.manageBookingTitleHighlight}
            </span>
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            View your booking details or cancel online in seconds whenever your plans change.
          </p>
        </motion.div>

        {loading ? (
          <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 space-y-4 animate-pulse">
            <div className="h-5 w-44 bg-slate-200 rounded" />
            <div className="h-4 w-72 bg-slate-100 rounded" />
            <div className="h-24 w-full bg-slate-100 rounded-2xl" />
          </div>
        ) : loadError || !booking ? (
          <div
            role="alert"
            className="bg-white/95 border-2 border-red-300 rounded-3xl p-7 space-y-4 shadow-[0_8px_0_0_rgba(239,68,68,0.12)]"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-extrabold text-red-950">
                  Booking Link Unavailable
                </h2>
                <p className="mt-1 text-sm text-red-800">
                  {loadError || 'We could not find a matching booking.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('client-login')}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
              >
                Open Client Log In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer"
              >
                Go to Book a Clean
              </button>
            </div>
          </div>
        ) : (
          <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(14,165,233,0.16)] space-y-6">
            <div
              aria-hidden="true"
              className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${
                booking.status === 'cancelled'
                  ? 'from-rose-500 to-amber-500'
                  : 'from-blue-500 via-cyan-400 to-emerald-500'
              }`}
            />

            {successMessage && (
              <div
                role="status"
                className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-sm font-bold text-emerald-900 flex items-start gap-2.5"
              >
                <span>{successMessage}</span>
              </div>
            )}

            {actionError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-sm font-bold text-red-900 flex items-start gap-2.5"
              >
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Booking Details Summary */}
            <div className="pt-1 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  Booking for {booking.name}
                </h2>
                <span
                  className={`text-xs font-extrabold uppercase tracking-wide ${
                    booking.status === 'cancelled'
                      ? 'text-rose-700'
                      : normalizePaymentStatus(booking.paymentStatus) === 'paid'
                      ? 'text-emerald-700'
                      : 'text-amber-800'
                  }`}
                >
                  Status:{' '}
                  {booking.status === 'cancelled'
                    ? 'Cancelled'
                    : normalizePaymentStatus(booking.paymentStatus) === 'paid'
                    ? 'Officially Confirmed (Paid)'
                    : 'Not Confirmed Yet (Payment Needed)'}
                </span>
              </div>

              {booking.status === 'confirmed' &&
                normalizePaymentStatus(booking.paymentStatus) !== 'paid' && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-300 flex items-start gap-2.5 text-xs text-rose-950"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-extrabold">
                        {siteContent.monzoPayment.unconfirmedWarningTitle}
                      </p>
                      <p className="leading-relaxed">
                        {siteContent.monzoPayment.unconfirmedWarningBody}
                      </p>
                    </div>
                  </div>
                )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm border-t border-b border-slate-100 py-4">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500">Date &amp; Time</p>
                    <p className="font-bold text-slate-900 tabular-nums">
                      {formatFriendlyDate(booking.date)} at {booking.startTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500">Package &amp; Payment</p>
                    <p className="font-bold text-slate-900">
                      {booking.service} —{' '}
                      {formatPaymentStatusLabel(normalizePaymentStatus(booking.paymentStatus), {
                        waitingConfirmLabel: siteContent.monzoPayment.awaitingConfirmBadge,
                        paidLabel: siteContent.monzoPayment.paidBadge,
                      })}{' '}
                      <span className="text-xs font-semibold text-slate-600">
                        ({formatPaymentMethodLabel(booking.paymentMethod)})
                      </span>{' '}
                      <span className="font-mono text-xs text-blue-700">
                        (Ref: {booking.paymentReference || generatePaymentReference(booking.id)})
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500">Address</p>
                    <p className="font-bold text-slate-900">
                      {booking.houseNumber} {booking.street}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Car className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500">Vehicle</p>
                    <p className="font-bold text-slate-900">{booking.carMakeModel}</p>
                  </div>
                </div>
              </div>
            </div>

            {booking.status === 'confirmed' &&
              normalizePaymentStatus(booking.paymentStatus) === 'awaiting_payment' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-white to-emerald-50 border-2 border-blue-300 space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-slate-900">
                    Pay £{booking.priceGBP}.00 via Monzo.me (Ref:{' '}
                    <span className="font-mono text-blue-700">
                      {booking.paymentReference || generatePaymentReference(booking.id)}
                    </span>
                    )
                  </p>
                  <InAppPaymentBox
                    bookingId={booking.id}
                    bookingName={booking.name}
                    date={booking.date}
                    startTime={booking.startTime}
                    priceGBP={booking.priceGBP}
                    paymentReference={
                      booking.paymentReference || generatePaymentReference(booking.id)
                    }
                    cancelToken={token}
                    siteContent={siteContent}
                    compact
                    onPaymentUpdated={(result) => {
                      setBooking((prev) =>
                        prev
                          ? {
                              ...prev,
                              paymentStatus: result.paymentStatus,
                              paymentMethod: result.paymentMethod,
                            }
                          : prev,
                      );
                      setSuccessMessage(
                        result.paymentStatus === 'paid'
                          ? 'This booking is Paid & Officially Confirmed!'
                          : `Payment submitted (${formatPaymentMethodLabel(result.paymentMethod)}). Bailey has been notified to confirm receipt and email you!`,
                      );
                    }}
                  />
                </div>
              )}

            {booking.status === 'cancelled' ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  This booking has been cancelled. Need a clean on a different day? Place a fresh booking below or message Bailey directly via email or Telegram.
                </p>
                <NotifyOwnerActions
                  title="Let Bailey know straight away"
                  subtitle="Send an email, message Bailey on Telegram, or copy the cancellation message below."
                  emailHref={buildNotifyEmailHref(
                    siteContent.contact.email,
                    `Cancelled Booking: ${booking.date} at ${booking.startTime}`,
                    buildCancelMessageText({
                      name: booking.name,
                      date: booking.date,
                      startTime: booking.startTime,
                      houseNumber: booking.houseNumber,
                      streetName: booking.street,
                      carMakeModel: booking.carMakeModel,
                    }),
                  )}
                  telegramUrl={siteContent.contact.telegramUrl}
                  telegramHandle={siteContent.contact.telegramHandle}
                  messageText={buildCancelMessageText({
                    name: booking.name,
                    date: booking.date,
                    startTime: booking.startTime,
                    houseNumber: booking.houseNumber,
                    streetName: booking.street,
                    carMakeModel: booking.carMakeModel,
                  })}
                />
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold cursor-pointer"
                >
                  Book a New Time
                </button>
              </div>
            ) : mode === 'overview' ? (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActionError('');
                    setSuccessMessage('');
                    setMode('confirm-cancel');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 text-rose-900 text-sm font-bold cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Cancel Booking</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('client-login')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-800 text-sm font-bold cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Open Client Log In</span>
                </button>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-rose-50 border-2 border-rose-300 space-y-4">
                <p className="text-sm font-bold text-rose-950">
                  Are you sure you want to cancel your clean on{' '}
                  <strong>
                    {formatFriendlyDate(booking.date)} at {booking.startTime}
                  </strong>
                  ? (Rescheduling is not an option — to choose another slot, cancel and create a new booking.)
                </p>
                <div className="p-3 rounded-xl bg-white border border-rose-200 flex items-start gap-2 text-xs text-rose-950">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-relaxed">
                    <strong>Non-refundable notice:</strong> {siteContent.monzoPayment.noRefundWarning}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busyCancel}
                    onClick={() => void handleConfirmCancel()}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
                  >
                    {busyCancel ? 'Cancelling...' : 'Yes, Cancel My Booking'}
                  </button>
                  <button
                    type="button"
                    disabled={busyCancel}
                    onClick={() => setMode('overview')}
                    className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-bold cursor-pointer"
                  >
                    Keep Booking
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
