import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileCheck2,
  Image,
  MailCheck,
  Monitor,
  Palette,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  SITE_CONTENT_UPDATED_EVENT,
  useSiteContent,
  writeCachedSiteContent,
} from '../context/SiteContentContext';
import {
  DEFAULT_SITE_CONTENT,
  type EmailCustomizationContent,
  type SiteContent,
} from '../utils/siteContent';

export type EmailKindId =
  | 'client_booked'
  | 'booked'
  | 'payment'
  | 'client_confirm'
  | 'cancelled'
  | 'reschedule'
  | 'owner_reschedule';

interface ConfirmationDraftFields {
  clientConfirmEmailSubject: string;
  clientConfirmEmailNote: string;
}

interface VerifyEmailRowResult {
  kind: EmailKindId;
  title: string;
  recipientLabel: 'To Client' | 'To Bailey';
  recipientEmail: string;
  subject: string;
  templateOk: boolean;
  unreplacedTokens: string[];
  htmlBytes: number;
  attachmentsCount: number;
  deliveryStatus: 'sent' | 'preview' | 'failed';
  provider: 'resend' | 'smtp' | 'ethereal' | 'none';
  previewUrl?: string;
  error?: string;
  durationMs: number;
}

interface VerifyAllEmailsReport {
  ok: boolean;
  totalChecked: number;
  templatesValidCount: number;
  liveSentCount: number;
  previewDeliveredCount: number;
  transportVerified: boolean;
  provider: string;
  targetEmail: string;
  transportError?: string;
  totalDurationMs: number;
  results: VerifyEmailRowResult[];
}

interface EmailCustomizationTabProps {
  ownerPassword: string;
  onOpenAllEmailsTab?: () => void;
}

const PREVIEW_OPTIONS: Array<{
  kind: EmailKindId;
  label: string;
  shortLabel: string;
  recipient: 'To Client' | 'To Bailey';
}> = [
  {
    kind: 'client_confirm',
    label: 'Client Booking Confirmation (Paid)',
    shortLabel: 'Client Confirm',
    recipient: 'To Client',
  },
  {
    kind: 'reschedule',
    label: 'Client Appointment Rescheduled',
    shortLabel: 'Client Reschedule',
    recipient: 'To Client',
  },
  {
    kind: 'owner_reschedule',
    label: 'Owner Reschedule Notification',
    shortLabel: 'Owner Reschedule',
    recipient: 'To Bailey',
  },
  {
    kind: 'client_booked',
    label: 'Client Booked + Monzo.me Link',
    shortLabel: 'Client Booked',
    recipient: 'To Client',
  },
  {
    kind: 'booked',
    label: 'Owner New Provisional Booking',
    shortLabel: 'Owner Booked',
    recipient: 'To Bailey',
  },
  {
    kind: 'payment',
    label: "Owner Client Tapped I've Paid",
    shortLabel: 'Client Paid Alert',
    recipient: 'To Bailey',
  },
  {
    kind: 'cancelled',
    label: 'Owner Booking Cancelled Alert',
    shortLabel: 'Cancelled',
    recipient: 'To Bailey',
  },
];

const QUICK_COLOR_THEMES: Array<{
  name: string;
  headerBgHex: string;
  accentColorHex: string;
}> = [
  { name: 'Bailey Navy & Sky', headerBgHex: '#0f172a', accentColorHex: '#0369a1' },
  { name: 'Deep Slate & Blue', headerBgHex: '#1e293b', accentColorHex: '#2563eb' },
  { name: 'Forest & Emerald', headerBgHex: '#064e3b', accentColorHex: '#0d9488' },
  { name: 'Charcoal & Indigo', headerBgHex: '#18181b', accentColorHex: '#4338ca' },
];

const TOKEN_CHIPS_CONFIRM = [
  '{name}',
  '{service}',
  '{date}',
  '{startTime}',
  '{price}',
  '{ref}',
  '{businessName}',
];

const TOKEN_CHIPS_RESCHEDULE = [
  '{name}',
  '{service}',
  '{date}',
  '{startTime}',
  '{oldDate}',
  '{oldStartTime}',
  '{price}',
  '{ref}',
  '{businessName}',
];

function extractConfirmFields(site: SiteContent): ConfirmationDraftFields {
  return {
    clientConfirmEmailSubject: site.monzoPayment.clientConfirmEmailSubject,
    clientConfirmEmailNote: site.monzoPayment.clientConfirmEmailNote,
  };
}

function normalizeHexOrFallback(value: string, fallback: string): string {
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : fallback;
}

export function EmailCustomizationTab({
  ownerPassword,
  onOpenAllEmailsTab,
}: EmailCustomizationTabProps) {
  const { siteContent } = useSiteContent();

  const [customDraft, setCustomDraft] = useState<EmailCustomizationContent>(
    siteContent.emailCustomization,
  );
  const [confirmDraft, setConfirmDraft] = useState<ConfirmationDraftFields>(() =>
    extractConfirmFields(siteContent),
  );
  const [editorSection, setEditorSection] = useState<
    'branding' | 'confirmation' | 'reschedule'
  >('branding');
  const [previewKind, setPreviewKind] = useState<EmailKindId>('client_confirm');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState('');
  const [previewData, setPreviewData] = useState<{
    title: string;
    recipientLabel: string;
    recipientEmail: string;
    subject: string;
    html: string;
  } | null>(null);

  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifyReport, setVerifyReport] = useState<VerifyAllEmailsReport | null>(null);

  const activeFieldRef = useRef<{
    section: 'confirmation' | 'reschedule';
    key: string;
    el: HTMLInputElement | HTMLTextAreaElement;
  } | null>(null);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync local drafts when external siteContent changes
  useEffect(() => {
    setCustomDraft(siteContent.emailCustomization);
    setConfirmDraft(extractConfirmFields(siteContent));
  }, [
    siteContent.emailCustomization,
    siteContent.monzoPayment.clientConfirmEmailSubject,
    siteContent.monzoPayment.clientConfirmEmailNote,
  ]);

  const hasUnsavedChanges =
    JSON.stringify(customDraft) !== JSON.stringify(siteContent.emailCustomization) ||
    JSON.stringify(confirmDraft) !== JSON.stringify(extractConfirmFields(siteContent));

  // Debounced live server-rendered preview matching exact outgoing SMTP/Resend HTML
  useEffect(() => {
    const ac = new AbortController();
    const timer = window.setTimeout(async () => {
      setPreviewLoading(true);
      setPreviewError('');
      try {
        const res = await fetch('/api/email/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ac.signal,
          body: JSON.stringify({
            password: ownerPassword,
            kind: previewKind,
            emailCustomization: customDraft,
            confirmationFields: confirmDraft,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || 'Could not render email preview.');
        }
        setPreviewData({
          title: typeof json.title === 'string' ? json.title : '',
          recipientLabel: typeof json.recipientLabel === 'string' ? json.recipientLabel : '',
          recipientEmail: typeof json.recipientEmail === 'string' ? json.recipientEmail : '',
          subject: typeof json.subject === 'string' ? json.subject : '',
          html: typeof json.html === 'string' ? json.html : '',
        });
      } catch (err) {
        if (ac.signal.aborted) return;
        setPreviewError(
          err instanceof Error ? err.message : 'Could not render live email preview.',
        );
      } finally {
        if (!ac.signal.aborted) {
          setPreviewLoading(false);
        }
      }
    }, 220);

    return () => {
      window.clearTimeout(timer);
      ac.abort();
    };
  }, [ownerPassword, previewKind, customDraft, confirmDraft]);

  const insertTokenIntoFocusedField = (
    token: string,
    section: 'confirmation' | 'reschedule',
  ) => {
    const active = activeFieldRef.current;
    if (!active || active.section !== section) {
      setSaveFeedback({
        tone: 'warn',
        text: 'Click inside a subject or message text box first, then click a placeholder token to insert it.',
      });
      return;
    }

    const { key, el } = active;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const nextValue = `${el.value.slice(0, start)}${token}${el.value.slice(end)}`;

    if (section === 'confirmation') {
      setConfirmDraft((prev) => {
        if (key in prev) {
          return { ...prev, [key]: nextValue };
        }
        return prev;
      });
      if (key === 'confirmSignOff' || key === 'confirmBadgeText' || key === 'confirmCtaLabel') {
        setCustomDraft((prev) => ({ ...prev, [key]: nextValue }));
      }
    } else {
      setCustomDraft((prev) => ({ ...prev, [key]: nextValue }));
    }

    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      try {
        el.setSelectionRange(cursor, cursor);
      } catch {
        // Ignore cursor positioning error
      }
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveFeedback(null);
    try {
      const payloadCustom: EmailCustomizationContent = {
        ...customDraft,
        accentColorHex: normalizeHexOrFallback(
          customDraft.accentColorHex,
          DEFAULT_SITE_CONTENT.emailCustomization.accentColorHex,
        ),
        headerBgHex: normalizeHexOrFallback(
          customDraft.headerBgHex,
          DEFAULT_SITE_CONTENT.emailCustomization.headerBgHex,
        ),
      };

      const res = await fetch('/api/owner/email-customization/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerPassword,
          emailCustomization: payloadCustom,
          confirmationFields: confirmDraft,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not save email customization settings.');
      }

      if (json.content) {
        writeCachedSiteContent(json.content as SiteContent);
        window.dispatchEvent(
          new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: json.content }),
        );
      }
      if (json.emailCustomization) {
        setCustomDraft(json.emailCustomization as EmailCustomizationContent);
      }
      if (json.monzoPayment) {
        const mp = json.monzoPayment as SiteContent['monzoPayment'];
        setConfirmDraft({
          clientConfirmEmailSubject: mp.clientConfirmEmailSubject,
          clientConfirmEmailNote: mp.clientConfirmEmailNote,
        });
      }

      setSaveFeedback({
        tone: 'ok',
        text: 'Saved! All future booking confirmations, rescheduling alerts, and essential emails will use your updated text and branding.',
      });
    } catch (err) {
      setSaveFeedback({
        tone: 'warn',
        text: err instanceof Error ? err.message : 'Could not save email customization.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setCustomDraft(DEFAULT_SITE_CONTENT.emailCustomization);
    setConfirmDraft(extractConfirmFields(DEFAULT_SITE_CONTENT));
    setSaveFeedback({
      tone: 'ok',
      text: 'Restored default email branding and copy in the editor. Click "Save Changes" when ready to apply live.',
    });
  };

  const handleVerifyAllEmails = async () => {
    setVerifyBusy(true);
    setVerifyError('');
    try {
      const res = await fetch('/api/email/verify-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerPassword,
          emailCustomization: {
            ...customDraft,
            accentColorHex: normalizeHexOrFallback(
              customDraft.accentColorHex,
              DEFAULT_SITE_CONTENT.emailCustomization.accentColorHex,
            ),
            headerBgHex: normalizeHexOrFallback(
              customDraft.headerBgHex,
              DEFAULT_SITE_CONTENT.emailCustomization.headerBgHex,
            ),
          },
          confirmationFields: confirmDraft,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not verify all 7 emails.');
      }
      setVerifyReport(json as VerifyAllEmailsReport);
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : 'Could not complete full email check.',
      );
    } finally {
      setVerifyBusy(false);
    }
  };

  const jumpToPreviewKind = (kind: EmailKindId) => {
    setPreviewKind(kind);
    previewContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                Email Customization &amp; Full Health Check
              </h2>
              {hasUnsavedChanges ? (
                <span className="px-2 py-0.5 rounded-md border border-amber-300 bg-amber-50 text-amber-900 text-[11px] font-bold">
                  Unsaved edits
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                  In Sync Live
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Edit the branding, photos, and wording for booking confirmation and rescheduling emails, preview live, and verify that all 7 essential emails across the site work properly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={verifyBusy}
              onClick={() => void handleVerifyAllEmails()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-extrabold cursor-pointer disabled:opacity-60 transition-colors"
            >
              <ShieldCheck className={`w-4 h-4 ${verifyBusy ? 'animate-spin' : ''}`} />
              <span>{verifyBusy ? 'Checking All 7 Emails...' : 'Verify All 7 Emails Work'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

        {saveFeedback && (
          <div
            role="status"
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              saveFeedback.tone === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <span>{saveFeedback.text}</span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-[11px] font-bold opacity-75 hover:opacity-100 cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* Main Split Grid: Editor Left + Live Email Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Customization Controls */}
        <section className="xl:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          {/* Sub-navigation Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setEditorSection('branding')}
              className={`px-3 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                editorSection === 'branding'
                  ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Branding &amp; Layout</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditorSection('confirmation');
                if (previewKind !== 'client_confirm') {
                  setPreviewKind('client_confirm');
                }
              }}
              className={`px-3 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                editorSection === 'confirmation'
                  ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MailCheck className="w-3.5 h-3.5" />
              <span>Booking Confirmation</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditorSection('reschedule');
                if (previewKind !== 'reschedule' && previewKind !== 'owner_reschedule') {
                  setPreviewKind('reschedule');
                }
              }}
              className={`px-3 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                editorSection === 'reschedule'
                  ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Rescheduling</span>
            </button>
          </div>

          {editorSection === 'branding' && (
            <div className="space-y-5">
              {/* Header Text */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Email Header Identity
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="ec-header-kicker"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Top Eyebrow / Kicker
                    </label>
                    <input
                      id="ec-header-kicker"
                      type="text"
                      maxLength={80}
                      value={customDraft.headerKicker}
                      onChange={(e) =>
                        setCustomDraft((prev) => ({ ...prev, headerKicker: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ec-header-brand"
                      className="block text-xs font-bold text-slate-700 mb-1"
                    >
                      Header Brand Name
                    </label>
                    <input
                      id="ec-header-brand"
                      type="text"
                      maxLength={80}
                      value={customDraft.headerBrandName}
                      onChange={(e) =>
                        setCustomDraft((prev) => ({
                          ...prev,
                          headerBrandName: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="ec-header-tagline"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Header Sub-tagline
                  </label>
                  <input
                    id="ec-header-tagline"
                    type="text"
                    maxLength={180}
                    value={customDraft.headerTagline}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({ ...prev, headerTagline: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>

              {/* Colors */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Header &amp; Accent Colors
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {QUICK_COLOR_THEMES.map((theme) => (
                      <button
                        key={theme.name}
                        type="button"
                        onClick={() =>
                          setCustomDraft((prev) => ({
                            ...prev,
                            headerBgHex: theme.headerBgHex,
                            accentColorHex: theme.accentColorHex,
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-sm border border-black/15"
                          style={{ backgroundColor: theme.headerBgHex }}
                        />
                        <span>{theme.name.split(' ')[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                    <label
                      htmlFor="ec-header-bg-hex"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Header Dark Base Hex
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        aria-label="Pick header background color"
                        type="color"
                        value={normalizeHexOrFallback(
                          customDraft.headerBgHex,
                          DEFAULT_SITE_CONTENT.emailCustomization.headerBgHex,
                        )}
                        onChange={(e) =>
                          setCustomDraft((prev) => ({ ...prev, headerBgHex: e.target.value }))
                        }
                        className="w-9 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer shrink-0 p-0.5"
                      />
                      <input
                        id="ec-header-bg-hex"
                        type="text"
                        maxLength={7}
                        value={customDraft.headerBgHex}
                        onChange={(e) =>
                          setCustomDraft((prev) => ({ ...prev, headerBgHex: e.target.value }))
                        }
                        placeholder="#0f172a"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5">
                    <label
                      htmlFor="ec-accent-hex"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Primary Accent Hex
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        aria-label="Pick accent color"
                        type="color"
                        value={normalizeHexOrFallback(
                          customDraft.accentColorHex,
                          DEFAULT_SITE_CONTENT.emailCustomization.accentColorHex,
                        )}
                        onChange={(e) =>
                          setCustomDraft((prev) => ({
                            ...prev,
                            accentColorHex: e.target.value,
                          }))
                        }
                        className="w-9 h-9 rounded-lg border border-slate-300 bg-white cursor-pointer shrink-0 p-0.5"
                      />
                      <input
                        id="ec-accent-hex"
                        type="text"
                        maxLength={7}
                        value={customDraft.accentColorHex}
                        onChange={(e) =>
                          setCustomDraft((prev) => ({
                            ...prev,
                            accentColorHex: e.target.value,
                          }))
                        }
                        placeholder="#0369a1"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Photo & Block Toggles */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Image className="w-3.5 h-3.5" />
                  <span>Included Photos &amp; Sections</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        key: 'showLogo',
                        title: "Bailey's Logo in Header",
                        desc: 'Displays your uploaded circular emblem next to the title.',
                      },
                      {
                        key: 'showHeroBanner',
                        title: 'Driveway Hero Photo Banner',
                        desc: 'Includes the full-width clean interior photo at the top.',
                      },
                      {
                        key: 'showFeatureBanner',
                        title: 'Vacuum Feature Photo',
                        desc: 'Shows the secondary interior detailing strip in client emails.',
                      },
                      {
                        key: 'showChecklistCard',
                        title: 'Day-Of Prep Checklist Card',
                        desc: 'Shows the 3-step driveway prep box in client confirmation emails.',
                      },
                    ] as const
                  ).map((toggle) => {
                    const enabled = customDraft[toggle.key];
                    return (
                      <button
                        key={toggle.key}
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() =>
                          setCustomDraft((prev) => ({
                            ...prev,
                            [toggle.key]: !prev[toggle.key],
                          }))
                        }
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-2.5 ${
                          enabled
                            ? 'bg-sky-50/70 border-sky-200'
                            : 'bg-slate-50 border-slate-200 opacity-80'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-extrabold text-slate-900">{toggle.title}</p>
                          <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                            {toggle.desc}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                            enabled
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          {enabled ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Text */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Email Footer Branding &amp; Policy
                </h3>
                <div>
                  <label
                    htmlFor="ec-footer-brand"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Footer Business Name
                  </label>
                  <input
                    id="ec-footer-brand"
                    type="text"
                    maxLength={100}
                    value={customDraft.footerBrandLine}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        footerBrandLine: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ec-footer-subtext"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Service Area / Location Line
                  </label>
                  <input
                    id="ec-footer-subtext"
                    type="text"
                    maxLength={260}
                    value={customDraft.footerSubtext}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({ ...prev, footerSubtext: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ec-footer-policy"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Policy Footnote
                  </label>
                  <textarea
                    id="ec-footer-policy"
                    rows={2}
                    maxLength={300}
                    value={customDraft.footerPolicyNote}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        footerPolicyNote: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {editorSection === 'confirmation' && (
            <div className="space-y-4">
              {/* Clickable Placeholder Chips */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-[11px] font-extrabold text-slate-700">
                  Click any text field below, then tap a token to insert:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TOKEN_CHIPS_CONFIRM.map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertTokenIntoFocusedField(token, 'confirmation')}
                      className="px-2 py-0.5 rounded-md border border-slate-300 bg-white hover:bg-sky-50 font-mono text-[11px] font-bold text-slate-800 cursor-pointer"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              </div>

              {/* Badge, CTA Button Label & Sign-off */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="ec-confirm-badge"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Status Badge Label
                  </label>
                  <input
                    id="ec-confirm-badge"
                    type="text"
                    maxLength={80}
                    value={customDraft.confirmBadgeText}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'confirmation',
                        key: 'confirmBadgeText',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        confirmBadgeText: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ec-confirm-cta"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Email Button Label
                  </label>
                  <input
                    id="ec-confirm-cta"
                    type="text"
                    maxLength={80}
                    value={customDraft.confirmCtaLabel}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'confirmation',
                        key: 'confirmCtaLabel',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        confirmCtaLabel: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ec-confirm-signoff"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Closing Sign-Off
                  </label>
                  <input
                    id="ec-confirm-signoff"
                    type="text"
                    maxLength={80}
                    value={customDraft.confirmSignOff}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'confirmation',
                        key: 'confirmSignOff',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        confirmSignOff: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* Client Confirmation Email */}
              <div className="p-4 rounded-xl border border-sky-200 bg-sky-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    Client Official Confirmation Email
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToPreviewKind('client_confirm')}
                    className="text-[11px] font-bold text-sky-800 hover:underline cursor-pointer"
                  >
                    Preview Client Email →
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="ec-client-confirm-subject"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Subject Line
                  </label>
                  <input
                    id="ec-client-confirm-subject"
                    type="text"
                    maxLength={160}
                    value={confirmDraft.clientConfirmEmailSubject}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'confirmation',
                        key: 'clientConfirmEmailSubject',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setConfirmDraft((prev) => ({
                        ...prev,
                        clientConfirmEmailSubject: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-client-confirm-note"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Confirmation Message Shown to Client
                  </label>
                  <textarea
                    id="ec-client-confirm-note"
                    rows={3}
                    maxLength={500}
                    value={confirmDraft.clientConfirmEmailNote}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'confirmation',
                        key: 'clientConfirmEmailNote',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setConfirmDraft((prev) => ({
                        ...prev,
                        clientConfirmEmailNote: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {editorSection === 'reschedule' && (
            <div className="space-y-4">
              {/* Clickable Placeholder Chips */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="text-[11px] font-extrabold text-slate-700">
                  Click any rescheduling text field below, then tap a token to insert:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TOKEN_CHIPS_RESCHEDULE.map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertTokenIntoFocusedField(token, 'reschedule')}
                      className="px-2 py-0.5 rounded-md border border-slate-300 bg-white hover:bg-teal-50 font-mono text-[11px] font-bold text-slate-800 cursor-pointer"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ec-reschedule-badge"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Reschedule Status Badge Text
                </label>
                <input
                  id="ec-reschedule-badge"
                  type="text"
                  maxLength={80}
                  value={customDraft.rescheduleBadgeText}
                  onFocus={(e) => {
                    activeFieldRef.current = {
                      section: 'reschedule',
                      key: 'rescheduleBadgeText',
                      el: e.currentTarget,
                    };
                  }}
                  onChange={(e) =>
                    setCustomDraft((prev) => ({
                      ...prev,
                      rescheduleBadgeText: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                />
              </div>

              {/* Client Reschedule Email */}
              <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    Client Reschedule Notification
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToPreviewKind('reschedule')}
                    className="text-[11px] font-bold text-teal-800 hover:underline cursor-pointer"
                  >
                    Preview Client Email →
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="ec-client-resched-subject"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Subject Line
                  </label>
                  <input
                    id="ec-client-resched-subject"
                    type="text"
                    maxLength={160}
                    value={customDraft.clientRescheduleSubject}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'clientRescheduleSubject',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        clientRescheduleSubject: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-client-resched-intro"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Opening Intro Line
                  </label>
                  <textarea
                    id="ec-client-resched-intro"
                    rows={2}
                    maxLength={600}
                    value={customDraft.clientRescheduleIntro}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'clientRescheduleIntro',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        clientRescheduleIntro: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-client-resched-note"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Closing Note to Client
                  </label>
                  <textarea
                    id="ec-client-resched-note"
                    rows={2}
                    maxLength={400}
                    value={customDraft.clientRescheduleNote}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'clientRescheduleNote',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        clientRescheduleNote: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>

              {/* Owner Reschedule Alert Email */}
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    Owner Reschedule Alert (To Bailey)
                  </p>
                  <button
                    type="button"
                    onClick={() => jumpToPreviewKind('owner_reschedule')}
                    className="text-[11px] font-bold text-blue-800 hover:underline cursor-pointer"
                  >
                    Preview Owner Email →
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="ec-owner-resched-subject"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Subject Line
                  </label>
                  <input
                    id="ec-owner-resched-subject"
                    type="text"
                    maxLength={160}
                    value={customDraft.ownerRescheduleSubject}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'ownerRescheduleSubject',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        ownerRescheduleSubject: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-owner-resched-intro"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Opening Intro Line
                  </label>
                  <textarea
                    id="ec-owner-resched-intro"
                    rows={2}
                    maxLength={600}
                    value={customDraft.ownerRescheduleIntro}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'ownerRescheduleIntro',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        ownerRescheduleIntro: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ec-owner-resched-note"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Closing Note for Bailey
                  </label>
                  <textarea
                    id="ec-owner-resched-note"
                    rows={2}
                    maxLength={400}
                    value={customDraft.ownerRescheduleNote}
                    onFocus={(e) => {
                      activeFieldRef.current = {
                        section: 'reschedule',
                        key: 'ownerRescheduleNote',
                        el: e.currentTarget,
                      };
                    }}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        ownerRescheduleNote: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Pane: Sandboxed Live Email Preview */}
        <section
          ref={previewContainerRef}
          className="xl:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-700" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Live Sandboxed Email Preview
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Monitor className="w-3 h-3" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-3 h-3" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          {/* Quick switches for primary customized emails + full dropdown */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {PREVIEW_OPTIONS.slice(0, 4).map((opt) => (
                <button
                  key={opt.kind}
                  type="button"
                  onClick={() => setPreviewKind(opt.kind)}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                    previewKind === opt.kind
                      ? 'bg-sky-700 text-white border-sky-800'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="ec-preview-select"
                className="text-[11px] font-bold text-slate-500 shrink-0"
              >
                Any email (7):
              </label>
              <select
                id="ec-preview-select"
                value={previewKind}
                onChange={(e) => setPreviewKind(e.target.value as EmailKindId)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
              >
                {PREVIEW_OPTIONS.map((opt) => (
                  <option key={opt.kind} value={opt.kind}>
                    [{opt.recipient}] {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Envelope Metadata Bar */}
          <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-500">
                {previewData?.recipientLabel || 'Loading'} ·{' '}
                <span className="font-mono text-slate-700">
                  {previewData?.recipientEmail || '...'}
                </span>
              </span>
              {previewLoading && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Updating...</span>
                </span>
              )}
            </div>
            <p className="font-extrabold text-slate-900 break-words">
              Subject: {previewData?.subject || 'Loading subject...'}
            </p>
          </div>

          {previewError ? (
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-900">
              {previewError}
            </div>
          ) : (
            <div className="flex justify-center bg-slate-100/80 rounded-xl border border-slate-200 p-2 sm:p-3 overflow-x-auto">
              <iframe
                title="Live Email Preview"
                sandbox=""
                srcDoc={previewData?.html || ''}
                className={`bg-white rounded-lg border border-slate-200 transition-all ${
                  previewDevice === 'mobile' ? 'w-[375px]' : 'w-full'
                } h-[560px]`}
              />
            </div>
          )}
        </section>
      </div>

      {/* Verify Every Single Email Works (7 / 7) Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Check That Every Single Email Works (All 7 Essential Emails)</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Tests template rendering, token replacement, embedded images, HTML size, and live mail transport (or pooled Ethereal preview delivery) across all 7 essential client and owner emails at once.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenAllEmailsTab && (
              <button
                type="button"
                onClick={onOpenAllEmailsTab}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Open Timing &amp; Logs Tab
              </button>
            )}
            <button
              type="button"
              disabled={verifyBusy}
              onClick={() => void handleVerifyAllEmails()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60 transition-colors"
            >
              <ShieldCheck className={`w-4 h-4 ${verifyBusy ? 'animate-spin' : ''}`} />
              <span>
                {verifyBusy ? 'Running 7-Email Diagnostic...' : 'Run Full 7-Email Check'}
              </span>
            </button>
          </div>
        </div>

        {verifyError && (
          <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-900">
            {verifyError}
          </div>
        )}

        {!verifyReport && !verifyBusy && (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-1.5">
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              Ready to verify all 7 essential booking, confirmation, reschedule, payment, and cancellation emails.
            </p>
            <p className="text-xs text-slate-500">
              Click <strong>Run Full 7-Email Check</strong> above to inspect every email using your current customization edits.
            </p>
          </div>
        )}

        {verifyReport && (
          <div className="space-y-4">
            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Total Checked
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                  {verifyReport.totalChecked} / 7
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Templates Valid
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-emerald-950 tabular-nums">
                  {verifyReport.templatesValidCount} / {verifyReport.totalChecked}
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-sky-200 bg-sky-50/60">
                <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                  {verifyReport.transportVerified ? 'Live Delivered' : 'Preview Links Ready'}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-sky-950 tabular-nums">
                  {verifyReport.transportVerified
                    ? `${verifyReport.liveSentCount} / ${verifyReport.totalChecked}`
                    : `${verifyReport.previewDeliveredCount} / ${verifyReport.totalChecked}`}
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Check Duration
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                  {(verifyReport.totalDurationMs / 1000).toFixed(2)}s
                </p>
              </div>
            </div>

            {/* Transport Health Banner */}
            {!verifyReport.transportVerified && (
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 space-y-1.5">
                <p className="text-xs font-extrabold text-amber-950 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    All 7 email templates compiled cleanly, with Ethereal SMTP previews generated. Live inbox transport reported:{' '}
                    {verifyReport.transportError || 'Unverified credentials'}
                  </span>
                </p>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  For direct Gmail inbox delivery to <span className="font-mono font-bold">{verifyReport.targetEmail}</span>, ensure <span className="font-mono font-bold">SMTP_PASS</span> uses a 16-character Google App Password (or configure <span className="font-mono font-bold">RESEND_API_KEY</span>).
                </p>
              </div>
            )}

            {/* 7-Email Diagnostic Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-3 font-extrabold">Email Type</th>
                    <th className="py-2.5 px-3 font-extrabold">Recipient</th>
                    <th className="py-2.5 px-3 font-extrabold">Template Health</th>
                    <th className="py-2.5 px-3 font-extrabold">Delivery Check</th>
                    <th className="py-2.5 px-3 font-extrabold text-right">Time</th>
                    <th className="py-2.5 px-3 font-extrabold text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {verifyReport.results.map((row) => (
                    <tr key={row.kind} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3">
                        <p className="font-extrabold text-slate-900">{row.title}</p>
                        <p className="text-[11px] text-slate-500 truncate max-w-xs">
                          {row.subject}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                            row.recipientLabel === 'To Client'
                              ? 'bg-sky-50 border-sky-200 text-sky-900'
                              : 'bg-indigo-50 border-indigo-200 text-indigo-900'
                          }`}
                        >
                          {row.recipientLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {row.templateOk ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              Valid ({Math.round(row.htmlBytes / 1024)} KB ·{' '}
                              {row.attachmentsCount} img)
                            </span>
                          </span>
                        ) : (
                          <span className="font-bold text-rose-700">
                            Issue ({row.unreplacedTokens.join(', ') || 'Empty'})
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {row.deliveryStatus === 'sent' ? (
                          <span className="inline-block px-2 py-0.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                            Sent ({row.provider.toUpperCase()})
                          </span>
                        ) : row.previewUrl ? (
                          <span className="inline-block px-2 py-0.5 rounded-md border border-sky-200 bg-sky-50 text-sky-900 text-[11px] font-bold">
                            Ethereal Ready
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-md border border-rose-200 bg-rose-50 text-rose-800 text-[11px] font-bold">
                            Check Failed
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap">
                        {row.durationMs}ms
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => jumpToPreviewKind(row.kind)}
                            className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-800 cursor-pointer"
                          >
                            Preview Here
                          </button>
                          {row.previewUrl && (
                            <a
                              href={row.previewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[11px] font-bold text-sky-900"
                            >
                              <span>Ethereal</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
