import { CalendarCheck, CloudSun, HelpCircle, Plus, Trash2 } from 'lucide-react';
import type { SiteContent } from '../../utils/siteContent';

interface EditorSectionProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
}

export function BookingFlowEditorSection({ draft, updateDraft }: EditorSectionProps) {
  const bf = draft.bookingFlow;
  const ph = draft.pageHeaders;

  const updateBf = <K extends keyof SiteContent['bookingFlow']>(
    key: K,
    value: SiteContent['bookingFlow'][K],
  ) => {
    updateDraft((p) => ({
      ...p,
      bookingFlow: { ...p.bookingFlow, [key]: value },
    }));
  };

  const updatePh = <K extends keyof SiteContent['pageHeaders']>(
    key: K,
    value: SiteContent['pageHeaders'][K],
  ) => {
    updateDraft((p) => ({
      ...p,
      pageHeaders: { ...p.pageHeaders, [key]: value },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Book Page Header & Confirmation Pass */}
      <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-950 flex items-center gap-2">
          <CalendarCheck className="w-4 h-4 text-emerald-600" />
          <span>Book a Clean Page Headers &amp; Confirmation Pass</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-600">Top Kicker</label>
            <input
              type="text"
              maxLength={100}
              value={ph.bookKicker}
              onChange={(e) => updatePh('bookKicker', e.target.value)}
              className="mt-0.5 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600">Title Start</label>
            <input
              type="text"
              maxLength={80}
              value={ph.bookTitleStart}
              onChange={(e) => updatePh('bookTitleStart', e.target.value)}
              className="mt-0.5 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-blue-700">Title Highlight</label>
            <input
              type="text"
              maxLength={80}
              value={ph.bookTitleHighlight}
              onChange={(e) => updatePh('bookTitleHighlight', e.target.value)}
              className="mt-0.5 w-full px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/40 text-xs font-bold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-600">Book Page Subtitle</label>
            <textarea
              rows={2}
              maxLength={400}
              value={ph.bookSubtitle}
              onChange={(e) => updatePh('bookSubtitle', e.target.value)}
              className="mt-0.5 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-rose-700">5-Seat Limit Warning</label>
            <textarea
              rows={2}
              maxLength={400}
              value={ph.bookSeatWarningText}
              onChange={(e) => updatePh('bookSeatWarningText', e.target.value)}
              className="mt-0.5 w-full px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={100}
            value={ph.bookConfirmedTitle}
            onChange={(e) => updatePh('bookConfirmedTitle', e.target.value)}
            placeholder="Confirmed heading"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
          <input
            type="text"
            maxLength={120}
            value={ph.bookScreenshotTitle}
            onChange={(e) => updatePh('bookScreenshotTitle', e.target.value)}
            placeholder="Screenshot prompt title"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
        </div>
        <textarea
          rows={2}
          maxLength={400}
          value={ph.bookScreenshotBody}
          onChange={(e) => updatePh('bookScreenshotBody', e.target.value)}
          placeholder="Screenshot prompt description"
          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={120}
            value={ph.bookServiceAreaTitle}
            onChange={(e) => updatePh('bookServiceAreaTitle', e.target.value)}
            placeholder="Bottom service area box title"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={100}
            value={ph.bookContactTitle}
            onChange={(e) => updatePh('bookContactTitle', e.target.value)}
            placeholder="Bottom contact box title"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
        </div>
      </div>

      {/* 2. All 4 Booking Steps & Post-Booking Pass Controls */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
          Booking Form Steps, Agreements &amp; Pass Buttons (All 19 Text Strings)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(
            [
              ['step1Title', 'Step 1 Heading (Street)', 100],
              ['otherStreetLabel', '"A different street" Radio Label', 60],
              ['otherStreetSorryPrefix', 'Outside Street Sorry Message Prefix', 300],
              ['step2TitlePrefix', 'Step 2 Title Prefix (Rules)', 80],
              ['agreeAllLabel', '"Agree to all" Button', 40],
              ['step3Title', 'Step 3 Heading (Monzo & Policy)', 120],
              ['cashAgreementText', 'Step 3 Monzo, Confirmation & Non-Refund Checkbox Text', 300],
              ['step4Title', 'Step 4 Heading (Pick Clean/Date)', 120],
              ['submitButtonLabel', 'Submit Booking Button Text', 80],
              ['confirmedBadge', 'Confirmed Badge Pill', 40],
              ['screenshotDoneTitle', 'Screenshot Taken Heading', 120],
              ['screenshotDoneBody', 'Screenshot Taken Subtitle', 300],
              ['screenshotConfirmButton', 'Confirm Screenshot Button', 80],
              ['screenshotConfirmedButton', 'Screenshot Confirmed Button', 80],
              ['downloadPassButton', 'Download PNG Pass Button', 80],
              ['popConfettiButton', 'Pop Confetti Button', 80],
              ['bookAnotherButton', 'Book Another Car Button', 80],
              ['dayOfChecklistLine', 'Booking Pass Day-Of Checklist Line', 300],
              ['notifyOwnerTitle', 'Notify Bailey Phone Box Heading', 140],
            ] as const
          ).map(([key, label, maxLen]) => (
            <div key={key} className="bg-white p-2.5 rounded-xl border border-slate-200">
              <label className="block text-[10px] font-bold text-slate-600">{label}</label>
              <input
                type="text"
                maxLength={maxLen}
                value={bf[key]}
                onChange={(e) => updateBf(key, e.target.value)}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2b. Monzo.me Link, Warnings & Confirmation Emails */}
      <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border-2 border-indigo-200 space-y-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
            Monzo.me Payment Link, Warnings &amp; Confirmation Emails
          </p>
          <p className="mt-0.5 text-[11px] text-indigo-900/80">
            Configure your Monzo.me link, checkout copy, provisional hold warnings, and confirmation emails sent when you click Confirm Paid. Email templates support placeholders: <code className="font-mono">{'{name}'}</code>, <code className="font-mono">{'{service}'}</code>, <code className="font-mono">{'{date}'}</code>, <code className="font-mono">{'{startTime}'}</code>, <code className="font-mono">{'{price}'}</code>, <code className="font-mono">{'{ref}'}</code>.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(
            [
              ['monzoMeInput', 'Your Monzo.me Link or Username', 260, false],
              ['payeeDisplayName', 'Payee Name Shown to Clients', 60, false],
              ['checkoutTitle', 'Checkout Step Heading', 120, false],
              ['checkoutInstructions', 'Checkout Step Instructions', 400, true],
              ['payButtonLabel', 'Monzo.me Pay Button Label', 80, false],
              ['fallbackPendingNotice', 'Notice When Monzo.me Link Not Set Yet', 400, true],
              ['confirmPaidButtonLabel', '"I\'ve Paid" Button Label', 80, false],
              ['pendingPassTitle', 'Unconfirmed Provisional Pass Title', 120, false],
              ['unconfirmedWarningTitle', 'Unconfirmed Booking Warning Title', 140, false],
              ['unconfirmedWarningBody', 'Unconfirmed Booking Warning Message', 500, true],
              ['noRefundWarning', 'Non-Refundable Cancellation Warning', 300, true],
              ['awaitingConfirmBadge', 'Waiting-For-Bailey Status Badge', 80, false],
              ['paidBadge', 'Officially Confirmed Paid Badge', 80, false],
              ['clientConfirmEmailSubject', 'Client Confirmation Email Subject', 160, false],
              ['clientConfirmEmailNote', 'Client Confirmation Email Message', 500, true],
              ['clientCustomizeButtonLabel', 'Client Portal "Customise Look" Button Text', 40, false],
            ] as const
          ).map(([key, label, maxLen, multiline]) => (
            <div
              key={key}
              className={`bg-white p-2.5 rounded-xl border border-indigo-200 ${
                multiline ? 'sm:col-span-2 lg:col-span-3' : ''
              }`}
            >
              <label className="block text-[10px] font-bold text-slate-600">{label}</label>
              {multiline ? (
                <textarea
                  rows={2}
                  maxLength={maxLen}
                  value={draft.monzoPayment[key]}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      monzoPayment: { ...p.monzoPayment, [key]: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              ) : (
                <input
                  type="text"
                  maxLength={maxLen}
                  value={draft.monzoPayment[key]}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      monzoPayment: { ...p.monzoPayment, [key]: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Client Portal & Day-Of Prep Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-blue-950">
            Client Log In &amp; Manage Booking Headers
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              maxLength={80}
              value={ph.clientLoginKicker}
              onChange={(e) => updatePh('clientLoginKicker', e.target.value)}
              placeholder="Client portal kicker"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
            <input
              type="text"
              maxLength={80}
              value={ph.clientLoginTitleStart}
              onChange={(e) => updatePh('clientLoginTitleStart', e.target.value)}
              placeholder="Title start"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
            <input
              type="text"
              maxLength={80}
              value={ph.clientLoginTitleHighlight}
              onChange={(e) => updatePh('clientLoginTitleHighlight', e.target.value)}
              placeholder="Title highlight"
              className="px-2.5 py-1.5 rounded-lg border border-sky-300 bg-white text-xs font-bold"
            />
          </div>
          <textarea
            rows={2}
            maxLength={400}
            value={ph.clientLoginSubtitle}
            onChange={(e) => updatePh('clientLoginSubtitle', e.target.value)}
            placeholder="Client portal subtitle"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={60}
            value={ph.clientLoginButton}
            onChange={(e) => updatePh('clientLoginButton', e.target.value)}
            placeholder="Find My Bookings button text"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-600">
                Edit Reviews Button
              </label>
              <input
                type="text"
                maxLength={60}
                value={ph.clientEditReviewsButton}
                onChange={(e) => updatePh('clientEditReviewsButton', e.target.value)}
                placeholder="Edit My Reviews"
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-rose-700">
                Delete Reviews Button
              </label>
              <input
                type="text"
                maxLength={60}
                value={ph.clientDeleteReviewsButton}
                onChange={(e) => updatePh('clientDeleteReviewsButton', e.target.value)}
                placeholder="Delete My Reviews"
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-rose-200 bg-white text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600">
                My Reviews Panel Title
              </label>
              <input
                type="text"
                maxLength={80}
                value={ph.clientReviewsSectionTitle}
                onChange={(e) => updatePh('clientReviewsSectionTitle', e.target.value)}
                placeholder="My Reviews"
                className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-sky-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              maxLength={80}
              value={ph.manageBookingKicker}
              onChange={(e) => updatePh('manageBookingKicker', e.target.value)}
              placeholder="Manage kicker"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
            <input
              type="text"
              maxLength={80}
              value={ph.manageBookingTitleStart}
              onChange={(e) => updatePh('manageBookingTitleStart', e.target.value)}
              placeholder="Manage title start"
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
            <input
              type="text"
              maxLength={80}
              value={ph.manageBookingTitleHighlight}
              onChange={(e) => updatePh('manageBookingTitleHighlight', e.target.value)}
              placeholder="Manage title highlight"
              className="px-2.5 py-1.5 rounded-lg border border-sky-300 bg-white text-xs font-bold"
            />
          </div>
        </div>

        {/* Client Day-Of Prep Checklist */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
              Client Portal Day-Of Checklist ({bf.prepChecklist.length}/12)
            </p>
            {bf.prepChecklist.length < 12 && (
              <button
                type="button"
                onClick={() =>
                  updateBf('prepChecklist', [
                    ...bf.prepChecklist,
                    {
                      id: `prep-${Date.now()}`,
                      label: 'New preparation step',
                      detail: 'Quick reminder shown in Client Log In.',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Step</span>
              </button>
            )}
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {bf.prepChecklist.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-2.5 rounded-xl bg-white border border-amber-200 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500">Step #{idx + 1}</span>
                  {bf.prepChecklist.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateBf(
                          'prepChecklist',
                          bf.prepChecklist.filter((_, i) => i !== idx),
                        )
                      }
                      className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={120}
                  value={item.label}
                  onChange={(e) => {
                    const next = [...bf.prepChecklist];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updateBf('prepChecklist', next);
                  }}
                  className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={260}
                  value={item.detail}
                  onChange={(e) => {
                    const next = [...bf.prepChecklist];
                    next[idx] = { ...next[idx], detail: e.target.value };
                    updateBf('prepChecklist', next);
                  }}
                  className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToolsEditorSection({ draft, updateDraft }: EditorSectionProps) {
  const ph = draft.pageHeaders;
  const qc = draft.quizConfig;

  const updatePh = <K extends keyof SiteContent['pageHeaders']>(
    key: K,
    value: SiteContent['pageHeaders'][K],
  ) => {
    updateDraft((p) => ({
      ...p,
      pageHeaders: { ...p.pageHeaders, [key]: value },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Weather Page */}
      <div className="p-4 sm:p-5 rounded-2xl bg-cyan-50/70 border border-cyan-200 space-y-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-cyan-950 flex items-center gap-2">
          <CloudSun className="w-4 h-4 text-cyan-600" />
          <span>Driveway Weather Page (All 14 Labels &amp; External Meteo URL)</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            maxLength={100}
            value={ph.weatherKicker}
            onChange={(e) => updatePh('weatherKicker', e.target.value)}
            placeholder="Weather kicker"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.weatherTitleStart}
            onChange={(e) => updatePh('weatherTitleStart', e.target.value)}
            placeholder="Title start"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.weatherTitleHighlight}
            onChange={(e) => updatePh('weatherTitleHighlight', e.target.value)}
            placeholder="Title highlight"
            className="px-3 py-1.5 rounded-lg border border-sky-300 bg-white text-xs font-bold"
          />
        </div>
        <textarea
          rows={2}
          maxLength={400}
          value={ph.weatherSubtitle}
          onChange={(e) => updatePh('weatherSubtitle', e.target.value)}
          placeholder="Weather subtitle"
          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              ['weatherRefreshButton', 'Refresh Button', 60],
              ['weatherGreatBadge', 'Great Weather Badge', 60],
              ['weatherOkayBadge', 'Okay Weather Badge', 60],
              ['weatherWetBadge', 'Wet Weather Badge', 60],
              ['weatherForecastTitle', '7-Day Title', 100],
              ['weatherAutoRefreshNote', 'Auto-Refresh Note', 100],
              ['weatherMeteoPrompt', 'Meteo Link Prompt', 140],
              ['weatherMeteoUrl', 'Meteo.uk URL', 200],
              ['weatherCtaTitle', 'Bottom CTA Title', 140],
              ['weatherCtaSubtitle', 'Bottom CTA Subtitle', 300],
            ] as const
          ).map(([key, label, maxLen]) => (
            <div key={key} className="bg-white p-2 rounded-lg border border-cyan-200">
              <label className="block text-[10px] font-bold text-slate-600">{label}</label>
              <input
                type="text"
                maxLength={maxLen}
                value={ph[key]}
                onChange={(e) => updatePh(key, e.target.value)}
                className="mt-0.5 w-full px-2 py-1 rounded border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2. Car Type Checker Page */}
      <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
        <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
          Car Type Checker Page (All 8 Labels)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            maxLength={80}
            value={ph.carTypeBadgePrefix}
            onChange={(e) => updatePh('carTypeBadgePrefix', e.target.value)}
            placeholder="Badge prefix"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.carTypeTitleStart}
            onChange={(e) => updatePh('carTypeTitleStart', e.target.value)}
            placeholder="Title start"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.carTypeTitleHighlight}
            onChange={(e) => updatePh('carTypeTitleHighlight', e.target.value)}
            placeholder="Title highlight"
            className="px-3 py-1.5 rounded-lg border border-sky-300 bg-white text-xs font-bold"
          />
        </div>
        <textarea
          rows={2}
          maxLength={400}
          value={ph.carTypeSubtitle}
          onChange={(e) => updatePh('carTypeSubtitle', e.target.value)}
          placeholder="Car Type subtitle"
          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            maxLength={120}
            value={ph.carTypeSeatWarningTitle}
            onChange={(e) => updatePh('carTypeSeatWarningTitle', e.target.value)}
            placeholder="5-seat warning title"
            className="px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-xs font-bold"
          />
          <input
            type="text"
            maxLength={140}
            value={ph.carTypeSearchPlaceholder}
            onChange={(e) => updatePh('carTypeSearchPlaceholder', e.target.value)}
            placeholder="Search input placeholder"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={400}
            value={ph.carTypeSeatWarningBody}
            onChange={(e) => updatePh('carTypeSeatWarningBody', e.target.value)}
            placeholder="5-seat warning body"
            className="px-3 py-1.5 rounded-lg border border-rose-200 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={120}
            value={ph.carTypeCustomTitle}
            onChange={(e) => updatePh('carTypeCustomTitle', e.target.value)}
            placeholder="Custom car check section title"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
        </div>
      </div>

      {/* 3. Self-Assessment Quiz Page & Questions */}
      <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-teal-950 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-teal-600" />
            <span>Self-Assessment Quiz Headers, Progress Steps &amp; Questions ({qc.questions.length}/25)</span>
          </p>
          {qc.questions.length < 25 && (
            <button
              type="button"
              onClick={() =>
                updateDraft((p) => ({
                  ...p,
                  quizConfig: {
                    ...p.quizConfig,
                    questions: [
                      ...p.quizConfig.questions,
                      {
                        id: `custom-${Date.now()}`,
                        stepTitle: 'Custom Check',
                        prompt: 'Any extra detail about your car?',
                        helper: 'Choose the closest match below.',
                        options: [
                          { value: 'opt1', label: 'Standard', hint: 'Quick clean is fine', points: 0 },
                          { value: 'opt2', label: 'Extra Mess', hint: 'Recommend £15 deep clean', points: 3 },
                        ],
                      },
                    ],
                  },
                }))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            maxLength={100}
            value={ph.quizKicker}
            onChange={(e) => updatePh('quizKicker', e.target.value)}
            placeholder="Quiz kicker"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.quizTitleStart}
            onChange={(e) => updatePh('quizTitleStart', e.target.value)}
            placeholder="Title start"
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
          />
          <input
            type="text"
            maxLength={80}
            value={ph.quizTitleHighlight}
            onChange={(e) => updatePh('quizTitleHighlight', e.target.value)}
            placeholder="Title highlight"
            className="px-3 py-1.5 rounded-lg border border-sky-300 bg-white text-xs font-bold"
          />
        </div>
        <textarea
          rows={2}
          maxLength={400}
          value={ph.quizSubtitle}
          onChange={(e) => updatePh('quizSubtitle', e.target.value)}
          placeholder="Quiz subtitle"
          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
          <div>
            <label className="block text-[11px] font-bold text-slate-700">
              End Result Wait Time (seconds)
            </label>
            <input
              type="number"
              min={0.5}
              max={15}
              step={0.5}
              value={Number(((qc.analyzeWaitMs || 4500) / 1000).toFixed(1))}
              onChange={(e) => {
                const secs = Number(e.target.value);
                const ms = Number.isFinite(secs)
                  ? Math.max(500, Math.min(15000, Math.round(secs * 1000)))
                  : 4500;
                updateDraft((p) => ({
                  ...p,
                  quizConfig: {
                    ...p.quizConfig,
                    analyzeWaitMs: ms,
                  },
                }));
              }}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold tabular-nums"
            />
            <p className="mt-1 text-[10px] text-slate-500">
              How long the analyzing bar spins at the end (default 4.5s).
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700">
              Analyzing Spinner Messages (one message per line, up to 8)
            </label>
            <textarea
              rows={3}
              value={qc.analyzingMessages.join('\n')}
              onChange={(e) =>
                updateDraft((p) => ({
                  ...p,
                  quizConfig: {
                    ...p.quizConfig,
                    analyzingMessages: e.target.value
                      .split('\n')
                      .filter((m) => m.trim().length > 0)
                      .slice(0, 8),
                  },
                }))
              }
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>
        </div>

        <div className="space-y-3">
          {qc.questions.map((q, qIdx) => (
            <div key={q.id || qIdx} className="p-3.5 rounded-xl bg-white border border-teal-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-teal-700">
                    Q#{qIdx + 1} ({q.id})
                  </span>
                  {['vehicle', 'street', 'rulesReady'].includes(q.id) && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      Core rule check ID — keep ID as &ldquo;{q.id}&rdquo;
                    </span>
                  )}
                </div>
                {qc.questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        quizConfig: {
                          ...p.quizConfig,
                          questions: p.quizConfig.questions.filter((_, i) => i !== qIdx),
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">Step Badge</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={q.stepTitle}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.quizConfig.questions];
                        next[qIdx] = { ...next[qIdx], stepTitle: e.target.value };
                        return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                      })
                    }
                    className="mt-0.5 w-full px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600">Question Prompt</label>
                  <input
                    type="text"
                    maxLength={180}
                    value={q.prompt}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.quizConfig.questions];
                        next[qIdx] = { ...next[qIdx], prompt: e.target.value };
                        return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                      })
                    }
                    className="mt-0.5 w-full px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600">Helper Text</label>
                <input
                  type="text"
                  maxLength={260}
                  value={q.helper}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.quizConfig.questions];
                      next[qIdx] = { ...next[qIdx], helper: e.target.value };
                      return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                    })
                  }
                  className="mt-0.5 w-full px-2.5 py-1 rounded border border-slate-300 text-xs"
                />
              </div>

              {/* Nested Options */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase text-slate-500">
                    Answer Options ({q.options.length}/6)
                  </span>
                  {q.options.length < 6 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => {
                          const next = [...p.quizConfig.questions];
                          next[qIdx] = {
                            ...next[qIdx],
                            options: [
                              ...next[qIdx].options,
                              {
                                value: `opt-${Date.now()}`,
                                label: 'New option',
                                hint: 'Option description',
                                points: 1,
                              },
                            ],
                          };
                          return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                        })
                      }
                      className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      + Add Option
                    </button>
                  )}
                </div>
                {q.options.map((opt, oIdx) => (
                  <div
                    key={opt.value || oIdx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200 items-center"
                  >
                    <input
                      type="text"
                      maxLength={40}
                      value={opt.value}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.quizConfig.questions];
                          const nextOpts = [...next[qIdx].options];
                          nextOpts[oIdx] = { ...nextOpts[oIdx], value: e.target.value };
                          next[qIdx] = { ...next[qIdx], options: nextOpts };
                          return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                        })
                      }
                      placeholder="Value key"
                      className="sm:col-span-2 px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-mono"
                    />
                    <input
                      type="text"
                      maxLength={140}
                      value={opt.label}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.quizConfig.questions];
                          const nextOpts = [...next[qIdx].options];
                          nextOpts[oIdx] = { ...nextOpts[oIdx], label: e.target.value };
                          next[qIdx] = { ...next[qIdx], options: nextOpts };
                          return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                        })
                      }
                      placeholder="Option label"
                      className="sm:col-span-4 px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold"
                    />
                    <input
                      type="text"
                      maxLength={200}
                      value={opt.hint}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.quizConfig.questions];
                          const nextOpts = [...next[qIdx].options];
                          nextOpts[oIdx] = { ...nextOpts[oIdx], hint: e.target.value };
                          next[qIdx] = { ...next[qIdx], options: nextOpts };
                          return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                        })
                      }
                      placeholder="Hint"
                      className="sm:col-span-4 px-2 py-1 rounded border border-slate-300 bg-white text-[11px]"
                    />
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={opt.points}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.quizConfig.questions];
                          const nextOpts = [...next[qIdx].options];
                          nextOpts[oIdx] = {
                            ...nextOpts[oIdx],
                            points: Math.max(0, Math.min(20, Number(e.target.value) || 0)),
                          };
                          next[qIdx] = { ...next[qIdx], options: nextOpts };
                          return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                        })
                      }
                      title="Points toward £15 Deep Clean"
                      className="sm:col-span-1 px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-mono text-center"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      {q.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateDraft((p) => {
                              const next = [...p.quizConfig.questions];
                              next[qIdx] = {
                                ...next[qIdx],
                                options: next[qIdx].options.filter((_, i) => i !== oIdx),
                              };
                              return { ...p, quizConfig: { ...p.quizConfig, questions: next } };
                            })
                          }
                          aria-label="Remove option"
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
