import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  buildMonzoPayUrl,
  hasValidMonzoLink,
  type PaymentStatus,
} from '../utils/monzo';
import type { SiteContent } from '../utils/siteContent';
import { formatFriendlyDate } from '../utils/bookingSchedule';
import { buildMonzoLinkRequestEmailHref } from '../utils/smsNotify';
import type { InAppPaymentUpdatedPayload } from './InAppPaymentBox';

export interface MonzoPayModalBooking {
  id: string;
  cancelToken: string;
  name: string;
  email: string;
  phone: string;
  serviceLabel: string;
  priceGBP: number;
  date: string;
  startTime: string;
  paymentReference: string;
  paymentStatus: PaymentStatus;
}

interface MonzoPayModalProps {
  isOpen: boolean;
  booking: MonzoPayModalBooking | null;
  siteContent: SiteContent;
  onClose: () => void;
  onPayLater: () => void;
  onPaymentUpdated: (result: InAppPaymentUpdatedPayload) => void;
}

export function MonzoPayModal({
  isOpen,
  booking,
  siteContent,
  onClose,
  onPayLater,
  onPaymentUpdated,
}: MonzoPayModalProps) {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError('');
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!booking) return null;

  const mp = siteContent.monzoPayment;
  const monzoReady = hasValidMonzoLink(mp.monzoMeInput);
  const monzoPayUrl = monzoReady
    ? buildMonzoPayUrl(mp.monzoMeInput, booking.priceGBP, booking.paymentReference)
    : null;

  const handleCopyField = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleMarkMonzoPaid = async () => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings/mark-payment-submitted', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          cancelToken: booking.cancelToken,
          clientEmail: booking.email,
          clientPhone: booking.phone,
          paymentMethod: 'monzo',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not notify Bailey right now.');
      }
      onPaymentUpdated({
        paymentStatus: json.paymentStatus === 'paid' ? 'paid' : 'pending_owner_confirm',
        paymentMethod: 'monzo',
        emailWarning: typeof json.emailWarning === 'string' ? json.emailWarning : undefined,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not update payment status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="monzo-pay-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5 my-auto text-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <p className="text-xs font-semibold text-amber-800 tabular-nums">
                  Slot held · {formatFriendlyDate(booking.date)} at {booking.startTime} · £
                  {booking.priceGBP}.00
                </p>
                <h2
                  id="monzo-pay-modal-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 text-balance"
                >
                  Pay Bailey via Monzo Pay
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close payment pop-up"
                className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {monzoReady && monzoPayUrl ? (
              <div className="space-y-3.5">
                <a
                  href={monzoPayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  <span>Pay £{booking.priceGBP}.00 with Monzo.me</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500">
                        Bailey&apos;s Monzo.me Link
                      </p>
                      <a
                        href={monzoPayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-xs sm:text-sm font-mono font-bold text-rose-700 hover:text-rose-900 underline break-all"
                      >
                        {monzoPayUrl}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyField('modal-url', monzoPayUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedKey === 'modal-url' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500">
                        Booking Reference
                      </p>
                      <p className="text-sm font-mono font-extrabold text-slate-900 tabular-nums">
                        {booking.paymentReference} · £{booking.priceGBP}.00
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyField('modal-ref', booking.paymentReference)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedKey === 'modal-ref' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Ref</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Supports any UK debit card, Apple Pay, Google Pay, or Monzo — you do not need a Monzo account.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3 text-amber-950">
                <p className="text-sm font-bold">
                  Bailey hasn&apos;t added his direct Monzo.me link yet
                </p>
                <p className="text-xs leading-relaxed">{mp.fallbackPendingNotice}</p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildMonzoLinkRequestEmailHref(siteContent.contact.email, {
                      name: booking.name,
                      date: booking.date,
                      startTime: booking.startTime,
                      priceGBP: booking.priceGBP,
                      paymentReference: booking.paymentReference,
                    })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Bailey for Monzo.me Link</span>
                  </a>
                  <a
                    href={siteContent.contact.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Message on Telegram ({siteContent.contact.telegramHandle})</span>
                  </a>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleMarkMonzoPaid()}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {submitting
                    ? 'Notifying Bailey to Confirm...'
                    : mp.confirmPaidButtonLabel || "I've Paid via Monzo.me — Notify Bailey to Confirm"}
                </span>
              </button>

              <button
                type="button"
                onClick={onPayLater}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
              >
                I&apos;ll pay in a moment — view provisional Booking Pass
              </button>
            </div>

            <p className="text-[11px] text-slate-500 flex items-start gap-1.5 leading-relaxed">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Your appointment isn&apos;t officially confirmed until Bailey checks your payment and sends your confirmation email. Payments are non-refundable if cancelled.
              </span>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
