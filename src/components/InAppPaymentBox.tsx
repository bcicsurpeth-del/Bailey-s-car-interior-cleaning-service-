import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  buildMonzoPayUrl,
  hasValidMonzoLink,
  type PaymentStatus,
} from '../utils/monzo';
import type { SiteContent } from '../utils/siteContent';
import { buildMonzoLinkRequestEmailHref } from '../utils/smsNotify';

export interface InAppPaymentUpdatedPayload {
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  emailWarning?: string;
}

interface InAppPaymentBoxProps {
  bookingId: string;
  bookingName: string;
  date: string;
  startTime: string;
  priceGBP: number;
  paymentReference: string;
  cancelToken?: string;
  clientEmail?: string;
  clientPhone?: string;
  siteContent: SiteContent;
  darkMode?: boolean;
  compact?: boolean;
  onPaymentUpdated: (result: InAppPaymentUpdatedPayload) => void;
}

export function InAppPaymentBox({
  bookingId,
  bookingName,
  date,
  startTime,
  priceGBP,
  paymentReference,
  cancelToken,
  clientEmail,
  clientPhone,
  siteContent,
  darkMode = false,
  compact = false,
  onPaymentUpdated,
}: InAppPaymentBoxProps) {
  const mp = siteContent.monzoPayment;
  const monzoReady = hasValidMonzoLink(mp.monzoMeInput);
  const monzoPayUrl = monzoReady
    ? buildMonzoPayUrl(mp.monzoMeInput, priceGBP, paymentReference)
    : null;

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const handleCopyField = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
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
          bookingId,
          cancelToken,
          clientEmail,
          clientPhone,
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
    <div className="space-y-3.5">
      {monzoReady && monzoPayUrl ? (
        <div
          className={`rounded-2xl border p-4 space-y-3.5 ${
            darkMode
              ? 'bg-slate-900/80 border-slate-700 text-slate-100'
              : 'bg-white border-rose-200 text-slate-900'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Pay £{priceGBP}.00 via Monzo.me</span>
            </p>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                darkMode
                  ? 'bg-rose-950 text-rose-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              Card, Apple/Google Pay or Monzo
            </span>
          </div>

          <p
            className={`text-xs leading-relaxed ${
              darkMode ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Tap below to open Bailey&apos;s <strong>Monzo.me</strong> page with{' '}
            <strong>£{priceGBP}.00</strong> and reference{' '}
            <strong className="font-mono">{paymentReference}</strong> ready. Anyone can pay with a{' '}
            <strong>debit card, Apple Pay, Google Pay, or Monzo</strong>—you don&apos;t need a Monzo account.
          </p>

          <div
            className={`px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 ${
              darkMode
                ? 'bg-slate-800/80 border-slate-700'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="min-w-0">
              <p
                className={`text-[10px] font-bold uppercase tracking-wide ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {compact ? 'Reference' : 'Payment Reference (Pre-filled)'}
              </p>
              <p className="text-sm font-extrabold font-mono tabular-nums mt-0.5 truncate">
                {paymentReference} · £{priceGBP}.00
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyField('monzo-ref', paymentReference)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer shrink-0 ${
                darkMode
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100'
                  : 'bg-white hover:bg-slate-100 border border-slate-300 text-slate-800'
              }`}
            >
              {copiedKey === 'monzo-ref' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy Ref</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={monzoPayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-xs"
            >
              <span>{mp.payButtonLabel || `Pay £${priceGBP}.00 with Monzo.me`}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <button
              type="button"
              onClick={() => void handleCopyField('monzo-url', monzoPayUrl)}
              className={`px-3.5 py-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                darkMode
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              {copiedKey === 'monzo-url' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`p-4 rounded-2xl border space-y-3 ${
            darkMode
              ? 'bg-amber-950/60 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-wide">
            Monzo.me Link Pending — Quick Contact Options
          </p>
          <p className="text-xs leading-relaxed">{mp.fallbackPendingNotice}</p>
          <div className="flex flex-wrap gap-2">
            <a
              href={buildMonzoLinkRequestEmailHref(siteContent.contact.email, {
                name: bookingName,
                date,
                startTime,
                priceGBP,
                paymentReference,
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

      <button
        type="button"
        disabled={submitting}
        onClick={() => void handleMarkMonzoPaid()}
        className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>
          {submitting
            ? 'Notifying Bailey to Confirm...'
            : mp.confirmPaidButtonLabel || "I've Paid via Monzo.me — Notify Bailey to Confirm"}
        </span>
      </button>

      <p
        className={`text-[11px] flex items-center justify-center gap-1.5 ${
          darkMode ? 'text-slate-400' : 'text-slate-500'
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
        <span>
          Monzo.me payment (£{priceGBP}.00 · Ref {paymentReference}). Your appointment confirms officially once Bailey clicks Confirm Paid.
        </span>
      </p>
    </div>
  );
}
