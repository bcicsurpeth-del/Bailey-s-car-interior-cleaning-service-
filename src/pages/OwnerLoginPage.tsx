import { FormEvent, Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Award,
  Bell,
  Calendar,
  CalendarClock,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Palette,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Trash2,
  Users,
  Volume2,
  XCircle,
  Youtube,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from '@firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirestoreNetworkUnavailable,
  OperationType,
} from '../firebase';
import {
  ALL_POSSIBLE_START_HOURS,
  AvailabilityMode,
  AvailabilitySchedule,
  DateAvailabilityOverride,
  DEFAULT_AVAILABILITY,
  formatFriendlyDate,
  formatIsoDateLocal,
  formatShortChipDate,
  getUpcomingDates,
  minutesToTimeString,
  normalizeAvailabilitySchedule,
  WEEKDAY_LABELS,
} from '../utils/bookingSchedule';
const WebsiteEditorPanel = lazy(() =>
  import('../components/WebsiteEditorPanel').then((m) => ({
    default: m.WebsiteEditorPanel,
  })),
);
import { EmailCustomizationTab } from '../components/EmailCustomizationTab';
import { YouTubeVideosTab } from '../components/YouTubeVideosTab';
import {
  addOwnerLiveAlert,
  clearOwnerLiveAlerts,
  dispatchBookingEventPush,
  getActivePushSubscription,
  isRunningInIframe,
  LiveOwnerAlert,
  notifyOwnerAuthChanged,
  OWNER_ALERTS_EVENT,
  OWNER_BOOKINGS_CHANGED_EVENT,
  OWNER_SESSION_KEY,
  playOwnerAlertChime,
  readOwnerLiveAlerts,
  subscribeOwnerDevicePush,
  unsubscribeOwnerDevicePush,
} from '../utils/smsNotify';
import {
  SITE_CONTENT_UPDATED_EVENT,
  useSiteContent,
  writeCachedSiteContent,
} from '../context/SiteContentContext';
import {
  DEFAULT_SITE_CONTENT,
  EmailScheduleContent,
  formatEmailDelayText,
} from '../utils/siteContent';
import {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  generatePaymentReference,
  hasValidMonzoLink,
  normalizeMonzoLinkInput,
  normalizePaymentStatus,
  type PaymentStatus,
} from '../utils/monzo';
import {
  isOwnerLoyaltyPreviewActive,
  OWNER_LOYALTY_PREVIEW_EVENT,
  setOwnerLoyaltyPreviewActive,
} from '../utils/loyalty';
import {
  clearClientSession,
  readStoredClientSession,
} from '../utils/clientSession';
import { getOwnerToken, setOwnerToken } from '../utils/ownerAuthMemory';

const SESSION_KEY = OWNER_SESSION_KEY;

interface BookingRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  houseNumber: string;
  street: string;
  carMakeModel: string;
  service: string;
  durationMinutes: number;
  priceGBP: number;
  date: string;
  startTime: string;
  notes: string;
  status: 'confirmed' | 'cancelled';
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  createdAtMs: number;
  paymentConfirmedAtMs?: number;
  clientBookedEmailSent?: boolean;
  clientConfirmEmailSent?: boolean;
}

interface ClientDirectoryEntry {
  key: string;
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  cars: string[];
  confirmedCount: number;
  cancelledCount: number;
  bookings: BookingRecord[];
}

interface OwnerReview {
  id: string;
  name: string;
  street: string;
  service: string;
  rating: number;
  comment: string;
  allowComments: boolean;
  createdAtMs: number;
}

type TestEmailKind =
  | 'client_booked'
  | 'booked'
  | 'payment'
  | 'client_confirm'
  | 'cancelled'
  | 'reschedule'
  | 'owner_reschedule';

interface EmailLogItem {
  id: string;
  kind: TestEmailKind | 'test';
  to: string;
  subject: string;
  text: string;
  status: 'sent' | 'preview' | 'failed';
  provider: 'resend' | 'smtp' | 'ethereal' | 'none';
  previewUrl?: string;
  error?: string;
  sentAt: string;
}

const EMAIL_LOG_BADGE_MAP: Record<EmailLogItem['kind'], { label: string; style: string }> = {
  client_booked: {
    label: 'To Client · Booked + Monzo.me Link',
    style: 'bg-cyan-100/90 border-cyan-300 text-cyan-950',
  },
  booked: {
    label: 'To Bailey · Provisional Booking',
    style: 'bg-emerald-100/90 border-emerald-300 text-emerald-950',
  },
  payment: {
    label: "To Bailey · Client Tapped I've Paid",
    style: 'bg-amber-100/90 border-amber-300 text-amber-950',
  },
  client_confirm: {
    label: 'To Client · Official Confirmation',
    style: 'bg-sky-100/90 border-sky-300 text-sky-950',
  },
  cancelled: {
    label: 'To Bailey · Booking Cancelled',
    style: 'bg-rose-100/90 border-rose-300 text-rose-950',
  },
  reschedule: {
    label: 'To Client · Appointment Rescheduled',
    style: 'bg-teal-100/90 border-teal-300 text-teal-950',
  },
  owner_reschedule: {
    label: 'To Bailey · Appointment Rescheduled',
    style: 'bg-sky-100/90 border-sky-300 text-sky-950',
  },
  test: {
    label: 'Test Email',
    style: 'bg-slate-100 border-slate-300 text-slate-800',
  },
};

const ALL_EMAIL_CATALOG: Array<{
  kind: TestEmailKind;
  step: string;
  recipient: 'To Client' | 'To Bailey';
  title: string;
  whenSent: string;
  whatItSays: string;
  buttonLabel: string;
  cardClass: string;
  badgeClass: string;
  btnClass: string;
}> = [
  {
    kind: 'client_booked',
    step: 'Step 1A',
    recipient: 'To Client',
    title: 'Client Booked + Monzo.me Link',
    whenSent: 'Sent automatically to the client as soon as they submit a booking.',
    whatItSays:
      'Gives their provisional booking details, payment reference, and your live Monzo.me link to pay.',
    buttonLabel: 'Test Client Booking + Link',
    cardClass: 'bg-cyan-50/70 border-cyan-200',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    btnClass: 'bg-cyan-700 hover:bg-cyan-800 text-white',
  },
  {
    kind: 'booked',
    step: 'Step 1B',
    recipient: 'To Bailey',
    title: 'Owner New Booking Alert',
    whenSent: 'Sent automatically to you at the exact same moment a client books a slot.',
    whatItSays:
      'Shows their name, time, address, car, package, £ amount, and whether their Monzo.me email sent.',
    buttonLabel: 'Test Owner Booking Alert',
    cardClass: 'bg-emerald-50/70 border-emerald-200',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  {
    kind: 'payment',
    step: 'Step 2',
    recipient: 'To Bailey',
    title: 'Client Tapped "I\'ve Paid"',
    whenSent:
      'Sent when a client clicks "I\'ve Paid via Monzo.me — Notify Bailey to Confirm" on the popup or pass.',
    whatItSays:
      'Alerts you with the expected £ amount + reference to check Monzo and click Confirm Paid.',
    buttonLabel: 'Test Client Paid Alert',
    cardClass: 'bg-amber-50/70 border-amber-200',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    btnClass: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  {
    kind: 'client_confirm',
    step: 'Step 3',
    recipient: 'To Client',
    title: 'Client Official Confirmation',
    whenSent:
      'Sent to the client when you click "Confirm Paid & Email Client" in Appointments.',
    whatItSays:
      'Confirms payment is verified, shares your custom note, day-of checklist, and no-refund reminder.',
    buttonLabel: 'Test Client Confirmation',
    cardClass: 'bg-blue-50/70 border-blue-200',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    btnClass: 'bg-blue-600 hover:bg-blue-700 text-white',
  },
  {
    kind: 'cancelled',
    step: 'Anytime',
    recipient: 'To Bailey',
    title: 'Booking Cancelled Alert',
    whenSent: 'Sent to you whenever a client cancels their booking inside Client Log In.',
    whatItSays:
      'Tells you who cancelled, their non-refundable payment status, and confirms the slot is free again.',
    buttonLabel: 'Test Cancel Alert',
    cardClass: 'bg-rose-50/70 border-rose-200',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
    btnClass: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
  {
    kind: 'reschedule',
    step: 'Reschedule A',
    recipient: 'To Client',
    title: 'Client Appointment Rescheduled',
    whenSent: 'Sent to the client immediately when they pick a new date/time in Client Log In.',
    whatItSays:
      'Confirms their updated slot, previous slot, verified payment status, and driveway details.',
    buttonLabel: 'Test Client Reschedule',
    cardClass: 'bg-teal-50/70 border-teal-200',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    btnClass: 'bg-teal-600 hover:bg-teal-700 text-white',
  },
  {
    kind: 'owner_reschedule',
    step: 'Reschedule B',
    recipient: 'To Bailey',
    title: 'Owner Appointment Rescheduled Alert',
    whenSent: 'Sent to you at the exact moment a client reschedules an appointment.',
    whatItSays:
      'Shows the client name, previous slot, new confirmed slot, address, car, and loyalty status.',
    buttonLabel: 'Test Owner Reschedule Alert',
    cardClass: 'bg-sky-50/70 border-sky-200',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    btnClass: 'bg-sky-700 hover:bg-sky-800 text-white',
  },
];

function normalizeUkPhoneKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0044') && digits.length >= 13) return `0${digits.slice(4)}`;
  if (digits.startsWith('44') && digits.length >= 11) return `0${digits.slice(2)}`;
  return digits;
}

function formatCountdown(targetMs: number): string {
  const diffMs = targetMs - Date.now();
  if (diffMs <= 0) return 'Due now';
  const totalMins = Math.round(diffMs / (60 * 1000));
  if (totalMins < 60) return `in ${totalMins}m`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours < 24) return mins > 0 ? `in ${hours}h ${mins}m` : `in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `in ${days}d ${hours % 24}h`;
}

export function OwnerLoginPage() {
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [setupConfirmInput, setSetupConfirmInput] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [ownerToken, setOwnerTokenState] = useState<string>(() => getOwnerToken());
  const [passwordUnlocked, setPasswordUnlocked] = useState<boolean>(() => Boolean(getOwnerToken()));
  const [ownerLoyaltyPreview, setOwnerLoyaltyPreview] = useState<boolean>(() =>
    isOwnerLoyaltyPreviewActive(),
  );

  useEffect(() => {
    let cancelled = false;
    fetch('/api/owner/auth-status')
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled && typeof json?.configured === 'boolean') {
          setAuthConfigured(json.configured);
        }
      })
      .catch(() => {
        if (!cancelled) setAuthConfigured(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const syncPreview = () => {
      setOwnerLoyaltyPreview(isOwnerLoyaltyPreviewActive());
    };
    window.addEventListener(OWNER_LOYALTY_PREVIEW_EVENT, syncPreview);
    return () => {
      window.removeEventListener(OWNER_LOYALTY_PREVIEW_EVENT, syncPreview);
    };
  }, []);

  const { siteContent } = useSiteContent();
  const [activeTab, setActiveTab] = useState<
    | 'bookings'
    | 'clients'
    | 'availability'
    | 'emails'
    | 'email_customization'
    | 'payments'
    | 'reviews'
    | 'videos'
    | 'website'
  >('bookings');
  const [bookingFilter, setBookingFilter] = useState<
    'all' | 'needs_confirm' | 'confirmed' | 'cancelled'
  >('all');
  const [bookingSearch, setBookingSearch] = useState<string>('');
  const [selectedClientFilter, setSelectedClientFilter] = useState<string | null>(null);
  const [clientSearch, setClientSearch] = useState<string>('');
  const [expandedClientKey, setExpandedClientKey] = useState<string | null>(null);

  // Live Firestore data
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState<boolean>(false);
  const [schedule, setSchedule] = useState<AvailabilitySchedule>(DEFAULT_AVAILABILITY);
  const [ownerReviews, setOwnerReviews] = useState<OwnerReview[]>([]);
  const [ownerReviewsLoading, setOwnerReviewsLoading] = useState<boolean>(false);

  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string>('');
  const [actionError, setActionError] = useState<string>('');

  // Availability editor inputs
  const [newBlockedDate, setNewBlockedDate] = useState<string>('');
  const [newExtraDate, setNewExtraDate] = useState<string>('');
  const [overrideDateInput, setOverrideDateInput] = useState<string>('');
  const [selectedMultiDates, setSelectedMultiDates] = useState<string[]>([]);
  const [overrideMode, setOverrideMode] = useState<'times' | 'window' | 'closed'>('times');
  const [overrideStartHour, setOverrideStartHour] = useState<number>(9);
  const [overrideEndHour, setOverrideEndHour] = useState<number>(17);
  const [overrideTimes, setOverrideTimes] = useState<string[]>([]);
  const [savingSchedule, setSavingSchedule] = useState<boolean>(false);
  const [scheduleSavedMsg, setScheduleSavedMsg] = useState<string>('');
  const [scheduleErrorMsg, setScheduleErrorMsg] = useState<string>('');

  // Live zero-signup phone/browser Web Push & alert state
  const inIframe = useMemo(() => isRunningInIframe(), []);
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  );
  const [pushSubscribedThisDevice, setPushSubscribedThisDevice] = useState<boolean>(false);
  const [pushSubscribedCount, setPushSubscribedCount] = useState<number>(0);
  const [pushBusy, setPushBusy] = useState<boolean>(false);
  const [pushFeedback, setPushFeedback] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);
  const [liveAlerts, setLiveAlerts] = useState<LiveOwnerAlert[]>(() => readOwnerLiveAlerts());

  // Owner Email Alerts & Test state
  const [emailTarget, setEmailTarget] = useState<string>('');
  const [emailConfigured, setEmailConfigured] = useState<boolean>(false);
  const [emailProvider, setEmailProvider] = useState<string>('none');
  const [emailBusy, setEmailBusy] = useState<boolean>(false);
  const [testingEmailKind, setTestingEmailKind] = useState<TestEmailKind | null>(null);
  const [emailFeedback, setEmailFeedback] = useState<{
    tone: 'ok' | 'warn';
    text: string;
    previewUrl?: string;
  } | null>(null);
  const [recentEmails, setRecentEmails] = useState<EmailLogItem[]>([]);
  const [paymentEmailNotice, setPaymentEmailNotice] = useState<{
    tone: 'ok' | 'warn';
    text: string;
    previewUrl?: string;
  } | null>(null);
  const [confirmClearMode, setConfirmClearMode] = useState<'cancelled' | 'all' | null>(null);
  const [deletingBookingId, setDeletingBookingId] = useState<string | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState<boolean>(false);
  const [missingEmailsBusy, setMissingEmailsBusy] = useState<boolean>(false);
  const [missingEmailsNotice, setMissingEmailsNotice] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  // Client Email Timing Schedule Editor state
  const [emailScheduleDraft, setEmailScheduleDraft] = useState<EmailScheduleContent>(
    siteContent.emailSchedule,
  );
  const [emailScheduleSaving, setEmailScheduleSaving] = useState<boolean>(false);
  const [emailScheduleRunningDue, setEmailScheduleRunningDue] = useState<boolean>(false);
  const [emailScheduleFeedback, setEmailScheduleFeedback] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  // Monzo.me Link state
  const [monzoLinkInput, setMonzoLinkInput] = useState<string>(
    siteContent.monzoPayment.monzoMeInput || '',
  );
  const [monzoSaving, setMonzoSaving] = useState<boolean>(false);
  const [bankFeedback, setBankFeedback] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  useEffect(() => {
    setMonzoLinkInput(siteContent.monzoPayment.monzoMeInput || '');
  }, [siteContent.monzoPayment.monzoMeInput]);

  useEffect(() => {
    setEmailScheduleDraft(siteContent.emailSchedule);
  }, [siteContent.emailSchedule]);

  const toggleMultiDate = (iso: string) => {
    setSelectedMultiDates((prev) =>
      prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso].sort(),
    );
  };

  const applyMultiDateOverrides = async () => {
    setScheduleErrorMsg('');
    if (selectedMultiDates.length === 0) {
      setScheduleErrorMsg('Please select at least one date on the calendar grid below.');
      return;
    }
    if (overrideMode === 'times' && overrideTimes.length === 0) {
      setScheduleErrorMsg('Select at least one start time, or switch to Hour Range / Closed.');
      return;
    }
    if (overrideMode === 'window' && overrideEndHour <= overrideStartHour + 1) {
      setScheduleErrorMsg(
        'Finish time must be at least 2 hours after start time for cleans to fit.',
      );
      return;
    }

    const nextOverride: DateAvailabilityOverride =
      overrideMode === 'closed'
        ? { mode: 'closed', startHour: 9, endHour: 18, allowedTimes: [] }
        : overrideMode === 'window'
        ? {
            mode: 'custom',
            startHour: overrideStartHour,
            endHour: overrideEndHour,
            allowedTimes: [],
          }
        : {
            mode: 'custom',
            startHour: 7,
            endHour: 21,
            allowedTimes: overrideTimes.slice(0, 14),
          };

    const nextOverrides = { ...schedule.dateOverrides };
    for (const d of selectedMultiDates) {
      nextOverrides[d] = nextOverride;
    }

    const nextSchedule: AvailabilitySchedule = {
      ...schedule,
      availabilityMode: 'specific_dates',
      dateOverrides: nextOverrides,
    };

    const timeSummary =
      overrideMode === 'closed'
        ? 'Closed all day'
        : overrideMode === 'times'
        ? `Start times: ${overrideTimes.join(', ')}`
        : `Hours: ${String(overrideStartHour).padStart(2, '0')}:00 – ${String(overrideEndHour).padStart(2, '0')}:00`;

    const success = await persistSchedule(
      nextSchedule,
      `✅ Saved & published for ${selectedMultiDates.length} date(s)! (${timeSummary}). Any unpicked dates & times are strictly unavailable.`,
    );
    if (success) {
      setSelectedMultiDates([]);
    }
  };

  const isFullyAuthorized = passwordUnlocked;

  // Load Availability schedule once authorized
  useEffect(() => {
    if (!isFullyAuthorized) return;
    let cancelled = false;
    void getDoc(doc(db, 'availability', 'schedule'))
      .then((snap) => {
        if (!cancelled && snap.exists()) {
          setSchedule(
            normalizeAvailabilitySchedule(snap.data() as Record<string, unknown>),
          );
        }
      })
      .catch((error) => {
        if (cancelled) return;
        if (isFirestoreNetworkUnavailable(error)) {
          setScheduleErrorMsg('Offline or slow connection — could not load latest availability schedule.');
          return;
        }
        handleFirestoreError(error, OperationType.GET, 'availability/schedule');
      });
    return () => {
      cancelled = true;
    };
  }, [isFullyAuthorized]);

  const refreshPushState = async () => {
    try {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setNotifPermission(Notification.permission);
      }
      const sub = await getActivePushSubscription();
      setPushSubscribedThisDevice(Boolean(sub));
      const res = await fetch('/api/push/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerToken }),
      });
      if (res.ok) {
        const json = await res.json();
        setPushSubscribedCount(typeof json.activeCount === 'number' ? json.activeCount : 0);
      }
    } catch {
      // Ignore push status check errors
    }
  };

  const refreshEmailStatus = async () => {
    try {
      const res = await fetch('/api/email/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerToken }),
      });
      if (res.ok) {
        const json = await res.json();
        setEmailConfigured(Boolean(json.configured));
        setEmailProvider(typeof json.provider === 'string' ? json.provider : 'none');
        if (typeof json.targetEmail === 'string' && json.targetEmail) {
          setEmailTarget(json.targetEmail);
        }
        if (Array.isArray(json.recentEmails)) {
          setRecentEmails(json.recentEmails as EmailLogItem[]);
        }
      }
    } catch {
      // Ignore email status check errors
    }
  };

  const handleTestEmail = async (kind: TestEmailKind) => {
    setEmailBusy(true);
    setTestingEmailKind(kind);
    setEmailFeedback(null);
    const kindLabel =
      kind === 'client_booked'
        ? 'client booking + Monzo.me link'
        : kind === 'payment'
        ? "client tapped I've paid"
        : kind === 'cancelled'
        ? 'cancellation'
        : kind === 'client_confirm'
        ? 'client confirmation'
        : kind === 'reschedule'
        ? 'client appointment rescheduled'
        : kind === 'owner_reschedule'
        ? 'owner reschedule alert'
        : 'owner booking alert';
    try {
      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerToken, kind }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || `Could not send test ${kindLabel} email.`);
      }
      if (Array.isArray(json.recentEmails)) {
        setRecentEmails(json.recentEmails as EmailLogItem[]);
      }
      const entry = json.entry as EmailLogItem | undefined;
      if (entry?.status === 'sent') {
        setEmailFeedback({
          tone: 'ok',
          text: `Real test "${kindLabel}" email sent to ${emailTarget} via ${entry.provider.toUpperCase()}! Check your inbox (and spam folder) — live client emails go to the client's booking email address.`,
        });
      } else if (entry?.status === 'failed') {
        const errText = typeof entry.error === 'string' ? entry.error : '';
        const hasInvalidResend =
          errText.includes('401') || errText.toLowerCase().includes('api key');
        const hasBadSmtpLogin =
          errText.includes('535') || errText.toLowerCase().includes('badcredentials') || errText.toLowerCase().includes('invalid login');
        let message = `Email delivery error (${entry.provider}): ${errText || 'Unknown error'}`;
        if (hasInvalidResend && hasBadSmtpLogin) {
          message = `Test email preview generated, but live delivery to ${emailTarget} needs valid credentials in AI Studio Secrets: either a valid RESEND_API_KEY (starts with re_...) OR your Gmail address in SMTP_USER + a 16-character Google App Password in SMTP_PASS.`;
        } else if (hasInvalidResend) {
          message = `Your RESEND_API_KEY in AI Studio Secrets is invalid (Resend keys start with re_...). Update RESEND_API_KEY or set SMTP_USER + Gmail App Password in SMTP_PASS.`;
        } else if (hasBadSmtpLogin) {
          message = `Gmail rejected SMTP login (535). Make sure SMTP_USER is your full Gmail address and SMTP_PASS is a 16-character Google App Password (not your regular Gmail password).`;
        }
        setEmailFeedback({
          tone: 'warn',
          text: message,
          previewUrl: entry.previewUrl,
        });
      } else if (entry?.previewUrl) {
        setEmailFeedback({
          tone: 'warn',
          text: `Test "${kindLabel}" email generated in Preview Mode! To send straight to ${emailTarget} (and live client emails), add RESEND_API_KEY or SMTP_USER + SMTP_PASS in AI Studio Secrets.`,
          previewUrl: entry.previewUrl,
        });
      } else {
        setEmailFeedback({
          tone: 'warn',
          text: `Test "${kindLabel}" email logged below in Preview Mode. To deliver live emails straight to ${emailTarget} and clients, add RESEND_API_KEY or SMTP_USER + SMTP_PASS in AI Studio Secrets.`,
        });
      }
    } catch (err) {
      setEmailFeedback({
        tone: 'warn',
        text: err instanceof Error ? err.message : `Could not send test ${kindLabel} email.`,
      });
    } finally {
      setEmailBusy(false);
      setTestingEmailKind(null);
    }
  };

  const handleSendMissingClientEmails = async (bookingId?: string) => {
    setMissingEmailsBusy(true);
    setMissingEmailsNotice(null);
    try {
      const res = await fetch('/api/owner/emails/send-missing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerToken, bookingId, forceAll: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not send client emails.');
      }
      if (Array.isArray(json.recentEmails)) {
        setRecentEmails(json.recentEmails as EmailLogItem[]);
      }
      const count = typeof json.sentCount === 'number' ? json.sentCount : 0;
      setMissingEmailsNotice({
        tone: 'ok',
        text:
          count > 0
            ? `Dispatched ${count} email(s) successfully to client(s) with dual picture banners, verified status badges & beautiful formatting!`
            : `All clients with bookings have received their emails! Everything is up to date.`,
      });
      void refreshEmailStatus();
      if (count > 0) {
        window.dispatchEvent(new CustomEvent(OWNER_BOOKINGS_CHANGED_EVENT));
      }
    } catch (err) {
      setMissingEmailsNotice({
        tone: 'warn',
        text: err instanceof Error ? err.message : 'Could not dispatch missing client emails.',
      });
    } finally {
      setMissingEmailsBusy(false);
    }
  };

  const handleSaveEmailSchedule = async (overrideSchedule?: EmailScheduleContent) => {
    const payload = overrideSchedule ?? emailScheduleDraft;
    setEmailScheduleSaving(true);
    setEmailScheduleFeedback(null);
    try {
      const res = await fetch('/api/owner/email-schedule/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          emailSchedule: payload,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not save client email timing settings.');
      }
      if (json.content) {
        writeCachedSiteContent(json.content);
        window.dispatchEvent(
          new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: json.content }),
        );
      }
      if (json.emailSchedule) {
        setEmailScheduleDraft(json.emailSchedule as EmailScheduleContent);
      }
      if (Array.isArray(json.recentEmails)) {
        setRecentEmails(json.recentEmails as EmailLogItem[]);
      }
      const dispatchedCount =
        typeof json.dispatchedCount === 'number' ? json.dispatchedCount : 0;
      if (dispatchedCount > 0) {
        window.dispatchEvent(new CustomEvent(OWNER_BOOKINGS_CHANGED_EVENT));
      }
      setEmailScheduleFeedback({
        tone: 'ok',
        text:
          dispatchedCount > 0
            ? `Saved client email timing! Also immediately checked due bookings and dispatched ${dispatchedCount} due email(s).`
            : 'Saved client email timing! All future and upcoming client emails will follow your updated schedule automatically.',
      });
    } catch (err) {
      setEmailScheduleFeedback({
        tone: 'warn',
        text:
          err instanceof Error
            ? err.message
            : 'Could not save client email timing settings.',
      });
    } finally {
      setEmailScheduleSaving(false);
    }
  };

  const handleRunDueClientEmails = async () => {
    setEmailScheduleRunningDue(true);
    setEmailScheduleFeedback(null);
    try {
      const res = await fetch('/api/owner/emails/run-due', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: ownerToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not check due emails right now.');
      }
      if (Array.isArray(json.recentEmails)) {
        setRecentEmails(json.recentEmails as EmailLogItem[]);
      }
      const dispatchedCount =
        typeof json.dispatchedCount === 'number' ? json.dispatchedCount : 0;
      if (dispatchedCount > 0) {
        window.dispatchEvent(new CustomEvent(OWNER_BOOKINGS_CHANGED_EVENT));
      }
      setEmailScheduleFeedback({
        tone: 'ok',
        text:
          dispatchedCount > 0
            ? `Checked all active bookings and sent ${dispatchedCount} scheduled client email(s) that were due!`
            : 'Checked all active bookings — no scheduled client emails are due right now.',
      });
    } catch (err) {
      setEmailScheduleFeedback({
        tone: 'warn',
        text: err instanceof Error ? err.message : 'Could not run due email check.',
      });
    } finally {
      setEmailScheduleRunningDue(false);
    }
  };

  useEffect(() => {
    const syncAlerts = () => setLiveAlerts(readOwnerLiveAlerts());
    window.addEventListener(OWNER_ALERTS_EVENT, syncAlerts);
    return () => window.removeEventListener(OWNER_ALERTS_EVENT, syncAlerts);
  }, []);

  useEffect(() => {
    if (!isFullyAuthorized) return;
    void refreshPushState();
    void refreshEmailStatus();
  }, [isFullyAuthorized]);

  const loadBookings = useCallback(async () => {
    if (!isFullyAuthorized) return;
    setBookingsLoading(true);
    try {
      const bookingsQ = query(
        collection(db, 'bookings'),
        where('status', 'in', ['confirmed', 'cancelled']),
        limit(50),
      );
      const snap = await getDocs(bookingsQ);
      const list: BookingRecord[] = snap.docs.map((d) => {
        const data = d.data();
        const ts =
          data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
        const confirmedTs =
          data.paymentConfirmedAt instanceof Timestamp ? data.paymentConfirmedAt.toMillis() : 0;
        return {
          id: d.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          houseNumber: typeof data.houseNumber === 'string' ? data.houseNumber : '',
          street: typeof data.street === 'string' ? data.street : '',
          carMakeModel: typeof data.carMakeModel === 'string' ? data.carMakeModel : '',
          service: typeof data.service === 'string' ? data.service : '',
          durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
          priceGBP: typeof data.priceGBP === 'number' ? data.priceGBP : 5,
          date: typeof data.date === 'string' ? data.date : '',
          startTime: typeof data.startTime === 'string' ? data.startTime : '',
          notes: typeof data.notes === 'string' ? data.notes : '',
          status: data.status === 'cancelled' ? 'cancelled' : 'confirmed',
          paymentMethod:
            typeof data.paymentMethod === 'string' && data.paymentMethod
              ? data.paymentMethod
              : 'monzo',
          paymentStatus: normalizePaymentStatus(data.paymentStatus),
          paymentReference:
            typeof data.paymentReference === 'string' && data.paymentReference
              ? data.paymentReference
              : generatePaymentReference(d.id),
          createdAtMs: ts,
          paymentConfirmedAtMs: confirmedTs,
          clientBookedEmailSent: data.clientBookedEmailSent === true,
          clientConfirmEmailSent: data.clientConfirmEmailSent === true,
        };
      });
      setBookings(list);
      setBookingsLoading(false);
    } catch (error) {
      setBookingsLoading(false);
      if (isFirestoreNetworkUnavailable(error)) {
        setActionError('Connection temporarily unavailable — tap Refresh Bookings to retry.');
        return;
      }
      handleFirestoreError(error, OperationType.LIST, 'bookings');
    }
  }, [isFullyAuthorized]);

  // Load Bookings once authorized, keep email statuses live, and re-sync on alerts
  useEffect(() => {
    if (!isFullyAuthorized) return;
    void loadBookings();
    const handleChanged = () => {
      void loadBookings();
    };
    window.addEventListener(OWNER_BOOKINGS_CHANGED_EVENT, handleChanged);
    const pollId = window.setInterval(() => {
      void refreshEmailStatus();
      void loadBookings();
    }, 12_000);
    return () => {
      window.removeEventListener(OWNER_BOOKINGS_CHANGED_EVENT, handleChanged);
      window.clearInterval(pollId);
    };
  }, [isFullyAuthorized, loadBookings]);

  const loadOwnerReviews = useCallback(async () => {
    if (!isFullyAuthorized) return;
    setOwnerReviewsLoading(true);
    try {
      const reviewsQ = query(
        collection(db, 'reviews'),
        where('rating', '>=', 1),
        where('rating', '<=', 5),
        limit(50),
      );
      const snap = await getDocs(reviewsQ);
      const list: OwnerReview[] = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
        return {
          id: d.id,
          name: typeof data.name === 'string' ? data.name : '',
          street: typeof data.street === 'string' ? data.street : '',
          service: typeof data.service === 'string' ? data.service : '',
          rating: typeof data.rating === 'number' ? data.rating : 5,
          comment: typeof data.comment === 'string' ? data.comment : '',
          allowComments: Boolean(data.allowComments),
          createdAtMs: ts,
        };
      });
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      setOwnerReviews(list);
      setOwnerReviewsLoading(false);
    } catch (error) {
      setOwnerReviewsLoading(false);
      if (isFirestoreNetworkUnavailable(error)) {
        return;
      }
      handleFirestoreError(error, OperationType.LIST, 'reviews');
    }
  }, [isFullyAuthorized]);

  useEffect(() => {
    if (!isFullyAuthorized) return;
    void loadOwnerReviews();
  }, [isFullyAuthorized, loadOwnerReviews]);

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    setActionBusyId(reviewId);
    setActionMessage('');
    setActionError('');
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setOwnerReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setActionMessage('Review successfully deleted.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not delete review.');
    } finally {
      setActionBusyId(null);
    }
  };

  const bookingCounts = useMemo(() => {
    let confirmed = 0;
    let cancelled = 0;
    let needsConfirm = 0;
    for (const b of bookings) {
      if (b.status === 'cancelled') {
        cancelled += 1;
      } else {
        confirmed += 1;
        if (b.paymentStatus !== 'paid') {
          needsConfirm += 1;
        }
      }
    }
    return { total: bookings.length, confirmed, cancelled, needsConfirm };
  }, [bookings]);

  const clientsDirectory = useMemo<ClientDirectoryEntry[]>(() => {
    const map = new Map<string, ClientDirectoryEntry>();
    const chronological = [...bookings].sort((a, b) =>
      `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`),
    );

    for (const b of chronological) {
      const key = `${b.email.trim().toLowerCase()}__${normalizeUkPhoneKey(b.phone)}`;
      const addr = `${b.houseNumber} ${b.street}`.trim();
      const existing = map.get(key);
      if (existing) {
        existing.bookings.push(b);
        if (b.status === 'cancelled') existing.cancelledCount += 1;
        else existing.confirmedCount += 1;
        if (addr && !existing.addresses.includes(addr)) existing.addresses.push(addr);
        if (b.carMakeModel && !existing.cars.includes(b.carMakeModel)) {
          existing.cars.push(b.carMakeModel);
        }
      } else {
        map.set(key, {
          key,
          name: b.name || b.email || 'Client',
          email: b.email,
          phone: b.phone,
          addresses: addr ? [addr] : [],
          cars: b.carMakeModel ? [b.carMakeModel] : [],
          confirmedCount: b.status === 'confirmed' ? 1 : 0,
          cancelledCount: b.status === 'cancelled' ? 1 : 0,
          bookings: [b],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [bookings]);

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return clientsDirectory;
    return clientsDirectory.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.addresses.some((a) => a.toLowerCase().includes(q)) ||
        c.cars.some((car) => car.toLowerCase().includes(q)),
    );
  }, [clientsDirectory, clientSearch]);

  const selectedClientRecord = useMemo(() => {
    if (!selectedClientFilter) return null;
    return clientsDirectory.find((c) => c.key === selectedClientFilter) ?? null;
  }, [clientsDirectory, selectedClientFilter]);

  const sortedBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    const filtered = bookings.filter((b) => {
      if (bookingFilter === 'needs_confirm') {
        if (b.status !== 'confirmed' || b.paymentStatus === 'paid') return false;
      } else if (bookingFilter !== 'all' && b.status !== bookingFilter) {
        return false;
      }
      if (selectedClientFilter) {
        const key = `${b.email.trim().toLowerCase()}__${normalizeUkPhoneKey(b.phone)}`;
        if (key !== selectedClientFilter) return false;
      }
      if (q) {
        const haystack = `${b.name} ${b.email} ${b.phone} ${b.houseNumber} ${b.street} ${b.carMakeModel} ${b.service} ${b.date} ${b.paymentReference}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return filtered.sort((a, b) => {
      if (bookingFilter === 'all' && a.status !== b.status) {
        return a.status === 'confirmed' ? -1 : 1;
      }
      if (a.status === 'confirmed' && b.status === 'confirmed') {
        const aUnpaid = a.paymentStatus !== 'paid' ? 0 : 1;
        const bUnpaid = b.paymentStatus !== 'paid' ? 0 : 1;
        if (aUnpaid !== bUnpaid) return aUnpaid - bUnpaid;
      }
      const keyA = `${a.date} ${a.startTime}`;
      const keyB = `${b.date} ${b.startTime}`;
      return keyA.localeCompare(keyB);
    });
  }, [bookings, bookingFilter, selectedClientFilter, bookingSearch]);

  const upcomingDates = useMemo(() => getUpcomingDates(45), []);

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (!passwordInput.trim()) {
      setPasswordError('Please enter a password.');
      return;
    }
    if (authConfigured === false) {
      if (passwordInput.trim().length < 6) {
        setPasswordError('Please choose a password of at least 6 characters.');
        return;
      }
      if (passwordInput !== setupConfirmInput) {
        setPasswordError('Passwords do not match.');
        return;
      }
    }
    setAuthBusy(true);
    try {
      const endpoint = authConfigured === false ? '/api/owner/setup' : '/api/owner/verify-bypass';
      const body =
        authConfigured === false
          ? { password: passwordInput }
          : { ownerPassword: passwordInput };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok || typeof json?.ownerToken !== 'string') {
        throw new Error(json?.error || 'Incorrect owner password. Please try again.');
      }
      setOwnerToken(json.ownerToken);
      setOwnerTokenState(json.ownerToken);
      setAuthConfigured(true);
      setPasswordUnlocked(true);
      setPasswordInput('');
      setSetupConfirmInput('');
      try {
        sessionStorage.setItem(SESSION_KEY, 'true');
      } catch {
        // Ignore storage restrictions
      }
      notifyOwnerAuthChanged();
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : 'Incorrect owner password. Please try again.',
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOwnerLogOut = () => {
    setPasswordUnlocked(false);
    setOwnerToken(null);
    setOwnerTokenState('');
    setOwnerLoyaltyPreviewActive(false);
    if (readStoredClientSession()?.mode === 'owner') {
      clearClientSession(true);
    }
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    notifyOwnerAuthChanged();
  };

  const handleCancelBooking = async (booking: BookingRecord) => {
    setActionError('');
    setActionMessage('');
    setActionBusyId(booking.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'bookedSlots', booking.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id ? { ...item, status: 'cancelled' } : item,
        ),
      );
      void dispatchBookingEventPush('cancelled', booking.id);
      void fetch('/api/bookings/notify-cancelled', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          name: booking.name,
          email: booking.email,
          phone: booking.phone,
          date: booking.date,
          startTime: booking.startTime,
          houseNumber: booking.houseNumber,
          streetName: booking.street,
          carMakeModel: booking.carMakeModel,
          service: booking.service,
          durationMinutes: booking.durationMinutes,
          priceGBP: booking.priceGBP,
          paymentStatus: booking.paymentStatus,
          paymentReference: booking.paymentReference,
        }),
      }).catch(() => {});
      setActionMessage(
        `Cancelled ${booking.name}'s booking (${formatFriendlyDate(booking.date)} at ${booking.startTime}). That slot is now free again!${
          booking.paymentStatus === 'paid' ? ' (Paid booking fees remain non-refundable.)' : ''
        }`,
      );
    } catch (error) {
      setActionError('Could not cancel this booking. Please try again.');
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${booking.id}`);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleConfirmPayment = async (
    booking: BookingRecord,
    nextStatus: PaymentStatus,
    resendEmail = false,
  ) => {
    setActionError('');
    setActionMessage('');
    setPaymentEmailNotice(null);
    setActionBusyId(booking.id);
    try {
      const res = await fetch('/api/owner/bookings/confirm-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          bookingId: booking.id,
          paymentStatus: nextStatus,
          resendEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not update payment status.');
      }

      const updatedStatus = normalizePaymentStatus(json.paymentStatus);
      const emailRes = json.emailResult as (EmailLogItem & { error?: string }) | undefined;
      const ownerEmailRes = json.ownerEmailResult as (EmailLogItem & { error?: string }) | undefined;
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? {
                ...item,
                paymentStatus: updatedStatus,
                clientConfirmEmailSent:
                  updatedStatus !== 'paid'
                    ? false
                    : emailRes && emailRes.status !== 'failed'
                    ? true
                    : item.clientConfirmEmailSent,
              }
            : item,
        ),
      );

      const scheduledDelayMinutes =
        typeof json.scheduledDelayMinutes === 'number' ? json.scheduledDelayMinutes : 0;
      const clientSkippedReason =
        typeof json.clientEmailSkippedReason === 'string' ? json.clientEmailSkippedReason : '';
      if (updatedStatus === 'paid') {
        if (emailRes || ownerEmailRes) {
          void refreshEmailStatus();
          const clientFailed = emailRes?.status === 'failed';
          const bothSent =
            (!emailRes || emailRes.status === 'sent') &&
            (!ownerEmailRes || ownerEmailRes.status === 'sent');
          const previewLink = emailRes?.previewUrl || ownerEmailRes?.previewUrl;
          if (clientFailed) {
            setPaymentEmailNotice({
              tone: 'warn',
              text: `Marked ${booking.name} as Paid, but the client confirmation email to ${booking.email} failed: ${emailRes.error || 'Delivery rejected by mail server'}. Click "Resend Confirm Email" or check Secrets / Email Log below.`,
              ...(previewLink ? { previewUrl: previewLink } : {}),
            });
          } else if (scheduledDelayMinutes > 0) {
            setPaymentEmailNotice({
              tone: 'ok',
              text: `Marked ${booking.name} as Paid & Officially Confirmed! Per your Email Schedule, the client confirmation email will auto-send in ${formatEmailDelayText(scheduledDelayMinutes)}.`,
            });
          } else if (clientSkippedReason && !emailRes) {
            setPaymentEmailNotice({
              tone: 'ok',
              text: `Marked ${booking.name} as Paid & Officially Confirmed! (${clientSkippedReason}).`,
            });
          } else if (bothSent) {
            setPaymentEmailNotice({
              tone: 'ok',
              text: `Confirmed ${booking.name} has paid £${booking.priceGBP} — official confirmation email sent to ${booking.email}!`,
            });
          } else if (previewLink) {
            setPaymentEmailNotice({
              tone: 'warn',
              text: `Marked ${booking.name} as Paid & Officially Confirmed! Client (${booking.email}) confirmation email logged in Preview Mode below.`,
              previewUrl: previewLink,
            });
          } else {
            setPaymentEmailNotice({
              tone: 'warn',
              text: `Marked ${booking.name} as Paid & Officially Confirmed! Client (${booking.email}) confirmation email logged below (configure RESEND_API_KEY or SMTP in Secrets for live inbox delivery).`,
            });
          }
        } else {
          setActionMessage(
            `Marked ${booking.name}'s booking as Paid & Officially Confirmed (Ref ${booking.paymentReference}).`,
          );
        }
      } else {
        setActionMessage(
          `Marked ${booking.name}'s booking (${booking.paymentReference}) as unconfirmed / awaiting payment.`,
        );
      }
      void loadBookings();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Could not update payment status.',
      );
    } finally {
      setActionBusyId(null);
    }
  };

  const handleSendClientEmailForBooking = async (
    booking: BookingRecord,
    kind: 'client_booked' | 'client_confirm',
  ) => {
    setActionError('');
    setActionMessage('');
    setActionBusyId(`${booking.id}:${kind}`);
    try {
      const res = await fetch('/api/owner/bookings/send-client-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          bookingId: booking.id,
          kind,
        }),
      });
      const json = await res.json();
      if (!res.ok || json.ok === false || json.entry?.status === 'failed') {
        throw new Error(
          json?.entry?.error || json?.error || 'Could not deliver client email.',
        );
      }
      const kindLabel =
        kind === 'client_booked' ? 'Booking + Monzo.me link' : 'Official confirmation';
      setActionMessage(`Dispatched ${kindLabel} email to ${booking.name} (${booking.email})!`);
      await loadBookings();
      await refreshEmailStatus();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Could not send client email right now.',
      );
      await refreshEmailStatus();
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteSingleBooking = async (booking: BookingRecord) => {
    setActionError('');
    setActionMessage('');
    setActionBusyId(booking.id);
    try {
      const res = await fetch('/api/owner/bookings/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          mode: 'single',
          bookingId: booking.id,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not remove this booking record.');
      }
      setBookings((prev) => prev.filter((item) => item.id !== booking.id));
      setDeletingBookingId(null);
      setActionMessage(
        `Removed ${booking.name}'s booking (${formatFriendlyDate(booking.date)} at ${booking.startTime}) completely.`,
      );
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Could not remove this booking record.',
      );
    } finally {
      setActionBusyId(null);
    }
  };

  const handleClearBookingsHistory = async (mode: 'cancelled' | 'all') => {
    setActionError('');
    setActionMessage('');
    setBulkDeleting(true);
    try {
      const res = await fetch('/api/owner/bookings/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          mode,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not clear booking records.');
      }

      if (mode === 'all') {
        setBookings([]);
        clearOwnerLiveAlerts();
        setRecentEmails([]);
        setSelectedClientFilter(null);
        setActionMessage('Removed all booking history, slot records, session alerts, and email logs.');
      } else {
        setBookings((prev) => prev.filter((item) => item.status !== 'cancelled'));
        setActionMessage('Cleared all cancelled bookings permanently.');
      }
      setConfirmClearMode(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Could not clear booking records.',
      );
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleSaveMonzoLink = async (clearLink = false) => {
    setMonzoSaving(true);
    setBankFeedback(null);

    const rawLink = clearLink ? '' : monzoLinkInput.trim();
    const canonicalLink = rawLink ? normalizeMonzoLinkInput(rawLink) : '';
    if (!clearLink && !canonicalLink) {
      setBankFeedback({
        tone: 'warn',
        text: 'Please enter a valid Monzo.me link or username (e.g. https://monzo.me/yourname or yourname).',
      });
      setMonzoSaving(false);
      return;
    }

    try {
      const res = await fetch('/api/owner/monzo/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          monzoMeInput: canonicalLink,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not save Monzo.me link.');
      }
      const nextLink = typeof json.monzoMeInput === 'string' ? json.monzoMeInput : canonicalLink;
      const nextSiteContent = {
        ...siteContent,
        monzoPayment: {
          ...siteContent.monzoPayment,
          monzoMeInput: nextLink,
        },
      };
      writeCachedSiteContent(nextSiteContent);
      window.dispatchEvent(
        new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: nextSiteContent }),
      );
      setMonzoLinkInput(nextLink);
      setBankFeedback({
        tone: 'ok',
        text: clearLink
          ? 'Cleared Monzo.me link.'
          : `Saved ${nextLink}! Clients will see a £10 / £15 Monzo.me pay button with their reference right after booking.`,
      });
    } catch (err) {
      setBankFeedback({
        tone: 'warn',
        text: err instanceof Error ? err.message : 'Could not save Monzo.me link.',
      });
    } finally {
      setMonzoSaving(false);
    }
  };

  const toggleWeekday = (dayNum: number) => {
    setSchedule((prev) => {
      const exists = prev.enabledWeekdays.includes(dayNum);
      return {
        ...prev,
        enabledWeekdays: exists
          ? prev.enabledWeekdays.filter((d) => d !== dayNum)
          : [...prev.enabledWeekdays, dayNum],
      };
    });
  };

  const addBlockedDate = () => {
    if (!newBlockedDate) return;
    setSchedule((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.includes(newBlockedDate)
        ? prev.blockedDates
        : [...prev.blockedDates, newBlockedDate].sort(),
      extraDates: prev.extraDates.filter((d) => d !== newBlockedDate),
    }));
    setNewBlockedDate('');
  };

  const removeBlockedDate = (d: string) => {
    setSchedule((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((x) => x !== d),
    }));
  };

  const addExtraDate = () => {
    if (!newExtraDate) return;
    setSchedule((prev) => ({
      ...prev,
      extraDates: prev.extraDates.includes(newExtraDate)
        ? prev.extraDates
        : [...prev.extraDates, newExtraDate].sort(),
      blockedDates: prev.blockedDates.filter((d) => d !== newExtraDate),
    }));
    setNewExtraDate('');
  };

  const removeExtraDate = (d: string) => {
    setSchedule((prev) => ({
      ...prev,
      extraDates: prev.extraDates.filter((x) => x !== d),
    }));
  };

  const toggleOverrideTime = (hhmm: string) => {
    setOverrideTimes((prev) =>
      prev.includes(hhmm)
        ? prev.filter((t) => t !== hhmm)
        : [...prev, hhmm].sort(),
    );
  };

  const persistSchedule = async (
    updatedSchedule: AvailabilitySchedule,
    successMsg?: string,
  ): Promise<boolean> => {
    setSavingSchedule(true);
    setScheduleSavedMsg('');
    setScheduleErrorMsg('');
    try {
      const trimmedOverrides: Record<string, DateAvailabilityOverride> = {};
      Object.keys(updatedSchedule.dateOverrides)
        .sort()
        .slice(0, 60)
        .forEach((k) => {
          trimmedOverrides[k] = updatedSchedule.dateOverrides[k];
        });

      const schedulePayload = {
        availabilityMode: updatedSchedule.availabilityMode || 'specific_dates',
        enabledWeekdays: updatedSchedule.enabledWeekdays.slice(0, 7),
        startHour: updatedSchedule.startHour,
        endHour: updatedSchedule.endHour,
        blockedDates: updatedSchedule.blockedDates.slice(0, 120),
        extraDates: updatedSchedule.extraDates.slice(0, 60),
        dateOverrides: trimmedOverrides,
        holidayNotice: updatedSchedule.holidayNotice.trim().slice(0, 200),
      };

      const res = await fetch('/api/availability/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerToken,
          schedule: schedulePayload,
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json?.error || 'Could not save availability.');
      }

      setSchedule(updatedSchedule);
      if (successMsg) {
        setScheduleSavedMsg(successMsg);
      }
      return true;
    } catch (error) {
      console.error('Error saving availability:', error);
      setScheduleErrorMsg(
        error instanceof Error ? error.message : 'Could not save your availability right now.',
      );
      return false;
    } finally {
      setSavingSchedule(false);
    }
  };

  const applyDateOverride = async () => {
    setScheduleErrorMsg('');
    if (!overrideDateInput || !/^\d{4}-\d{2}-\d{2}$/.test(overrideDateInput)) {
      setScheduleErrorMsg('Please choose a specific date first.');
      return;
    }
    if (overrideMode === 'times' && overrideTimes.length === 0) {
      setScheduleErrorMsg('Select at least one start time, or switch to Closed All Day.');
      return;
    }
    if (overrideMode === 'window' && overrideEndHour <= overrideStartHour + 1) {
      setScheduleErrorMsg(
        'Finish time must be at least 2 hours after start time for cleans to fit.',
      );
      return;
    }

    const nextOverride: DateAvailabilityOverride =
      overrideMode === 'closed'
        ? { mode: 'closed', startHour: 9, endHour: 18, allowedTimes: [] }
        : overrideMode === 'window'
        ? {
            mode: 'custom',
            startHour: overrideStartHour,
            endHour: overrideEndHour,
            allowedTimes: [],
          }
        : {
            mode: 'custom',
            startHour: 7,
            endHour: 21,
            allowedTimes: overrideTimes.slice(0, 14),
          };

    const nextSchedule: AvailabilitySchedule = {
      ...schedule,
      availabilityMode: 'specific_dates',
      dateOverrides: {
        ...schedule.dateOverrides,
        [overrideDateInput]: nextOverride,
      },
    };

    const timeSummary =
      overrideMode === 'closed'
        ? 'Closed all day'
        : overrideMode === 'times'
        ? `Start times: ${overrideTimes.join(', ')}`
        : `Hours: ${String(overrideStartHour).padStart(2, '0')}:00 – ${String(overrideEndHour).padStart(2, '0')}:00`;

    await persistSchedule(
      nextSchedule,
      `✅ Saved & published! ${formatFriendlyDate(overrideDateInput)} is now live (${timeSummary}). Any unpicked dates & times are strictly unavailable.`,
    );
  };

  const editDateOverride = (dateKey: string, existingOverride: DateAvailabilityOverride) => {
    setOverrideDateInput(dateKey);
    if (existingOverride.mode === 'closed') {
      setOverrideMode('closed');
    } else if (existingOverride.allowedTimes.length > 0) {
      setOverrideMode('times');
      setOverrideTimes(existingOverride.allowedTimes);
    } else {
      setOverrideMode('window');
      setOverrideStartHour(existingOverride.startHour);
      setOverrideEndHour(existingOverride.endHour);
    }
  };

  const removeDateOverride = async (dateKey: string) => {
    const next = { ...schedule.dateOverrides };
    delete next[dateKey];
    const nextSchedule: AvailabilitySchedule = {
      ...schedule,
      dateOverrides: next,
    };
    await persistSchedule(
      nextSchedule,
      `Removed ${formatFriendlyDate(dateKey)} from your booking calendar.`,
    );
  };

  const handleSetMode = async (mode: AvailabilityMode) => {
    const nextSchedule: AvailabilitySchedule = {
      ...schedule,
      availabilityMode: mode,
    };
    await persistSchedule(
      nextSchedule,
      mode === 'specific_dates'
        ? 'Switched to Specific Dates Only (TidyCal style): Only dates you explicitly add below are available to clients.'
        : 'Switched to Weekly Recurring Schedule: Clients can book every week on your selected weekdays.',
    );
  };

  const handleSaveSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (schedule.endHour <= schedule.startHour + 1) {
      setScheduleErrorMsg(
        'Closing hour must be at least 2 hours after opening hour so cleans can fit.',
      );
      return;
    }
    await persistSchedule(
      schedule,
      'Saved! Your live booking calendar is updated immediately.',
    );
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 animate-wiggle" />
              <span>Owner controls</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Owner{' '}
              <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                Log In
              </span>
            </h1>
            <p className="mt-2 text-base text-slate-600 max-w-2xl">
              Bailey’s private dashboard to edit available days &amp; hours, and to view or cancel customer bookings.
            </p>
          </div>

          {passwordUnlocked && (
            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setOwnerLoyaltyPreviewActive(!ownerLoyaltyPreview)}
                aria-pressed={ownerLoyaltyPreview}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer transition-colors shadow-xs ${
                  ownerLoyaltyPreview
                    ? 'bg-violet-700 hover:bg-violet-800 text-white border-violet-900/30'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
                }`}
                title="Toggle Tier 50 Master Legend preview"
              >
                <Award className={`w-3.5 h-3.5 ${ownerLoyaltyPreview ? 'text-amber-300' : 'text-amber-600'}`} />
                <span>{ownerLoyaltyPreview ? 'Tier 50 Demo: Active' : 'Tier 50 Demo'}</span>
              </button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleOwnerLogOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-300 text-rose-900 text-xs font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </motion.button>
            </div>
          )}
        </motion.div>

        {!passwordUnlocked ? (
          /* Step 1: Owner Password Gate */
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-7 sm:p-8 shadow-[0_10px_0_0_rgba(139,92,246,0.18)] space-y-5"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-violet-500 to-fuchsia-500 animate-gradient-flow"
            />
            <div className="flex items-center gap-3 pt-1">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {authConfigured === false ? 'Claim Owner Password' : 'Enter Owner Password'}
                </h2>
                <p className="text-xs text-slate-500">
                  {authConfigured === false
                    ? 'First-run setup: choose your owner password (or configure OWNER_PASSWORD in Secrets)'
                    : 'Required before accessing any booking controls'}
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label htmlFor="owner-password" className="block text-sm font-bold text-slate-800">
                  {authConfigured === false ? 'New Owner Password' : 'Password'}
                </label>
                <input
                  id="owner-password"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={authConfigured === false ? 'At least 6 characters' : 'Enter owner password'}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                />
              </div>

              {authConfigured === false && (
                <div>
                  <label htmlFor="owner-password-confirm" className="block text-sm font-bold text-slate-800">
                    Confirm Owner Password
                  </label>
                  <input
                    id="owner-password-confirm"
                    type="password"
                    required
                    value={setupConfirmInput}
                    onChange={(e) => setSetupConfirmInput(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              )}

              {passwordError && (
                <p
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800"
                >
                  {passwordError}
                </p>
              )}

              <motion.button
                type="submit"
                disabled={authBusy}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 text-white font-bold text-sm cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)] flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {authBusy
                    ? 'Verifying...'
                    : authConfigured === false
                    ? 'Save Password & Unlock'
                    : 'Unlock Owner Controls'}
                </span>
              </motion.button>
            </form>
          </motion.section>
        ) : (
          /* Authorized Owner Dashboard */
          <div className="space-y-6">
            {/* Top-Tier Preview Alert Banner (Only when active) */}
            {ownerLoyaltyPreview && (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
                  <Award className="w-5 h-5 text-amber-300 shrink-0" />
                  <span>
                    Top-Tier Loyalty Website Preview is <strong>ACTIVE</strong> (Tier 50 — £3.50 discount demo on Home &amp; Book pages).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOwnerLoyaltyPreviewActive(false)}
                  className="px-3 py-1.5 rounded-xl bg-white text-violet-900 hover:bg-violet-50 text-xs font-black cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  Turn Off Demo
                </button>
              </div>
            )}

            {/* Summary Overview Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('bookings');
                  setBookingFilter('all');
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  activeTab === 'bookings' && bookingFilter === 'all'
                    ? 'bg-blue-50/90 border-blue-500 shadow-xs'
                    : 'bg-white/95 border-sky-200 hover:border-blue-400'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  All Appointments
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                  {bookingCounts.total}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('bookings');
                  setBookingFilter('needs_confirm');
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  activeTab === 'bookings' && bookingFilter === 'needs_confirm'
                    ? 'bg-amber-100/90 border-amber-500 shadow-xs'
                    : 'bg-amber-50/90 border-amber-300 hover:border-amber-500'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800 flex items-center justify-between">
                  <span>Needs Pay Confirm</span>
                  {bookingCounts.needsConfirm > 0 && (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  )}
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-amber-950 tabular-nums">
                  {bookingCounts.needsConfirm}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('bookings');
                  setBookingFilter('confirmed');
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  activeTab === 'bookings' && bookingFilter === 'confirmed'
                    ? 'bg-emerald-100/90 border-emerald-500 shadow-xs'
                    : 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-400'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                  Active Slots
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-emerald-950 tabular-nums">
                  {bookingCounts.confirmed}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('bookings');
                  setBookingFilter('cancelled');
                }}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  activeTab === 'bookings' && bookingFilter === 'cancelled'
                    ? 'bg-rose-100/90 border-rose-500 shadow-xs'
                    : 'bg-rose-50/90 border-rose-200 hover:border-rose-400'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-rose-700">
                  Cancelled
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-rose-950 tabular-nums">
                  {bookingCounts.cancelled}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('clients')}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                  activeTab === 'clients'
                    ? 'bg-indigo-100/90 border-indigo-500 shadow-xs'
                    : 'bg-indigo-50/90 border-indigo-200 hover:border-indigo-400'
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-700">
                  Clients
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-indigo-950 tabular-nums">
                  {clientsDirectory.length}
                </p>
              </button>
            </div>

            {/* Dashboard Tabs */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('bookings')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'bookings'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-700 shadow-sm'
                    : 'bg-white text-slate-700 border-sky-200 hover:border-blue-400'
                }`}
              >
                <CalendarClock className="w-4 h-4" />
                <span>Appointments ({bookingCounts.total})</span>
                {bookingCounts.needsConfirm > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-400 text-amber-950 font-black animate-pulse">
                    {bookingCounts.needsConfirm}
                  </span>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('clients')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'clients'
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white border-indigo-700 shadow-sm'
                    : 'bg-white text-slate-700 border-sky-200 hover:border-indigo-400'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Clients ({clientsDirectory.length})</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('availability')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'availability'
                    ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white border-violet-700 shadow-sm'
                    : 'bg-white text-slate-700 border-sky-200 hover:border-violet-400'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Availability</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('emails')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'emails'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-white text-slate-700 border-emerald-200 hover:border-emerald-400'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Emails &amp; Alerts</span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    emailConfigured
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {emailConfigured ? emailProvider.toUpperCase() : 'Preview'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('email_customization')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'email_customization'
                    ? 'bg-gradient-to-r from-sky-600 to-blue-600 text-white border-sky-700 shadow-sm'
                    : 'bg-white text-slate-700 border-sky-200 hover:border-sky-400'
                }`}
              >
                <Palette className="w-4 h-4" />
                <span>Email Customization</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('payments')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'payments'
                    ? 'bg-gradient-to-r from-rose-600 to-orange-600 text-white border-rose-700 shadow-sm'
                    : 'bg-white text-slate-700 border-rose-200 hover:border-rose-400'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Payments &amp; Monzo</span>
                {hasValidMonzoLink(siteContent.monzoPayment.monzoMeInput) && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    Live
                  </span>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('reviews')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'reviews'
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-700 shadow-sm'
                    : 'bg-white text-slate-700 border-amber-200 hover:border-amber-400'
                }`}
              >
                <Star className="w-4 h-4 fill-current" />
                <span>Reviews ({ownerReviews.length})</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('videos')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'videos'
                    ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-700 shadow-sm'
                    : 'bg-white text-slate-700 border-rose-200 hover:border-rose-400'
                }`}
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube Videos (3)</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab('website')}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'website'
                    ? 'bg-gradient-to-r from-blue-600 to-teal-600 text-white border-blue-700 shadow-sm'
                    : 'bg-white text-slate-700 border-sky-200 hover:border-blue-400'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>Edit Website</span>
              </motion.button>
            </div>

            {/* Tab Panels */}
            {activeTab === 'emails' ? (
              <div className="space-y-6">

            {/* Live Zero-Signup Phone/Browser Push Alerts Card */}
            <section className="p-4 sm:p-5 rounded-3xl bg-white/95 border-2 border-sky-300 shadow-[0_6px_0_0_rgba(14,165,233,0.12)] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Instant Phone &amp; Browser Push Alerts (No Sign-Up Needed)</span>
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Get automatic background push notifications whenever a client books or cancels — even with the browser closed ({pushSubscribedCount} subscribed device{pushSubscribedCount === 1 ? '' : 's'}). Clients can also contact you via Email, Telegram, or Copy Message buttons.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {inIframe && (
                    <a
                      href="/#owner-login"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Full Tab (Required for Push)</span>
                    </a>
                  )}

                  {!pushSubscribedThisDevice ? (
                    <button
                      type="button"
                      disabled={pushBusy}
                      onClick={async () => {
                        setPushBusy(true);
                        setPushFeedback(null);
                        const result = await subscribeOwnerDevicePush(ownerToken);
                        setPushFeedback({
                          tone: result.ok ? 'ok' : 'warn',
                          text: result.message,
                        });
                        await refreshPushState();
                        setPushBusy(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>{pushBusy ? 'Enabling...' : 'Enable Push on This Device'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pushBusy}
                      onClick={async () => {
                        setPushBusy(true);
                        await unsubscribeOwnerDevicePush(ownerToken);
                        setPushFeedback({
                          tone: 'warn',
                          text: 'Push notifications turned off for this device.',
                        });
                        await refreshPushState();
                        setPushBusy(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Push Active (Turn Off)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={async () => {
                      setPushBusy(true);
                      playOwnerAlertChime();
                      addOwnerLiveAlert(
                        'booked',
                        'Test Alert — New Booking',
                        'Example alert: Abbotside Close · £10 Deep Clean',
                      );
                      try {
                        const res = await fetch('/api/push/test', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ password: ownerToken }),
                        });
                        const json = await res.json();
                        if (res.ok) {
                          setPushFeedback({
                            tone: json.sent > 0 ? 'ok' : 'warn',
                            text:
                              json.sent > 0
                                ? `Sent live test push notification to ${json.sent} subscribed device(s)!`
                                : 'In-app test alert triggered! To get background phone lock-screen alerts, open this page in a normal phone browser tab and tap "Enable Push on This Device".',
                          });
                        }
                      } catch {
                        // Keep local alert visible
                      }
                      setPushBusy(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-800 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Alert</span>
                  </button>
                </div>
              </div>

              {inIframe && (
                <p className="text-xs text-indigo-900 bg-indigo-50 border border-indigo-200 rounded-xl px-3.5 py-2 font-medium">
                  <strong>Preview window note:</strong> Browsers block phone/desktop push permission prompts inside embedded preview frames. Tap <strong>Open in Full Tab</strong> (or open this website URL on your phone; on iPhone use Share → Add to Home Screen) to turn on real lock-screen alerts.
                </p>
              )}

              {notifPermission === 'denied' && !inIframe && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 font-medium">
                  Notifications are currently blocked in your browser site settings. Allow notifications for this site in your browser&apos;s address bar / settings and tap Enable Push again.
                </p>
              )}

              {pushFeedback && (
                <p
                  role="status"
                  className={`text-xs font-bold rounded-xl px-3.5 py-2 border ${
                    pushFeedback.tone === 'ok'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  {pushFeedback.text}
                </p>
              )}

              {liveAlerts.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Recent Session Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => clearOwnerLiveAlerts()}
                      className="text-[11px] font-bold text-slate-500 hover:text-rose-700 cursor-pointer"
                    >
                      Clear alerts
                    </button>
                  </div>
                  <ul className="space-y-2 max-h-40 overflow-y-auto">
                    {liveAlerts.map((alert) => (
                      <li
                        key={alert.id}
                        className={`px-3.5 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                          alert.kind === 'cancelled'
                            ? 'bg-rose-50 border-rose-200 text-rose-950'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        }`}
                      >
                        <span className="font-semibold">
                          <strong>{alert.title}</strong> · {alert.body}
                        </span>
                        <span className="font-mono text-[11px] opacity-75 shrink-0">
                          {alert.timeLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Owner Email Alerts & Editable Client Email Schedule Card */}
            <section className="p-4 sm:p-5 rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-[0_6px_0_0_rgba(16,185,129,0.12)] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-slate-900 flex flex-wrap items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Email Alerts, Timing Schedule &amp; Test Emails (All 7 Essential Emails)</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        emailConfigured
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      {emailConfigured
                        ? `Live (${emailProvider.toUpperCase()})`
                        : 'Preview Mode'}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Control exactly <strong>when client emails send</strong> below, or test any email safely to{' '}
                    <span className="font-mono font-bold text-slate-800">{emailTarget}</span>.
                  </p>
                </div>
              </div>

              {recentEmails.some(
                (e) =>
                  e.status === 'failed' &&
                  (e.error?.includes('535') ||
                    e.error?.toLowerCase().includes('badcredentials') ||
                    e.error?.toLowerCase().includes('username and password not accepted')),
              ) && (
                <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 space-y-2">
                  <div className="flex items-center gap-2 font-extrabold text-xs sm:text-sm text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Action Needed for Real Inbox Delivery (Gmail SMTP)</span>
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Google Gmail blocked the mail server login with <strong>535 BadCredentials</strong>. Google accounts require a 16-character <strong>App Password</strong> rather than your regular account password.
                  </p>
                  <div className="text-xs text-amber-900 bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1.5">
                    <p className="font-bold">Quick 1-Minute Fix:</p>
                    <ol className="list-decimal list-inside space-y-1 text-[11px] leading-relaxed">
                      <li>Ensure <strong>2-Step Verification</strong> is ON for <span className="font-mono font-bold">{emailTarget || 'your configured Gmail account'}</span>.</li>
                      <li>Visit <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="font-bold underline text-blue-700">myaccount.google.com/apppasswords</a>.</li>
                      <li>Create an App Password (name it <em>Bailey Car Care</em>) and paste the 16 characters into your <span className="font-mono font-bold">SMTP_PASS</span> secret.</li>
                    </ol>
                  </div>
                  <p className="text-[11px] text-amber-800 font-semibold">
                    Meanwhile, all emails are safely generated as one-click <strong>Ethereal Previews</strong> below so nothing is ever lost.
                  </p>
                </div>
              )}

              {/* Editable Client Email Timing Schedule */}
              {(() => {
                const es = emailScheduleDraft;
                const enabledCount = [
                  es.clientBookedEnabled,
                  es.clientConfirmEnabled,
                ].filter(Boolean).length;

                const scheduleRows: Array<{
                  id: string;
                  title: string;
                  subtitle: string;
                  enabledKey: 'clientBookedEnabled' | 'clientConfirmEnabled';
                  minutesKey: 'clientBookedDelayMinutes' | 'clientConfirmDelayMinutes';
                  timingDirection: string;
                  presets: Array<{ label: string; minutes: number }>;
                }> = [
                  {
                    id: 'client_booked',
                    title: '1. Booking + Monzo.me Link Email',
                    subtitle: 'Sent after client submits a booking',
                    enabledKey: 'clientBookedEnabled',
                    minutesKey: 'clientBookedDelayMinutes',
                    timingDirection: 'after booking',
                    presets: [
                      { label: 'Immediately', minutes: 0 },
                      { label: '5 mins', minutes: 5 },
                      { label: '15 mins', minutes: 15 },
                      { label: '30 mins', minutes: 30 },
                      { label: '1 hour', minutes: 60 },
                    ],
                  },
                  {
                    id: 'client_confirm',
                    title: '2. Official Confirmation Email',
                    subtitle: 'Sent after you mark a booking Paid',
                    enabledKey: 'clientConfirmEnabled',
                    minutesKey: 'clientConfirmDelayMinutes',
                    timingDirection: 'after confirming payment',
                    presets: [
                      { label: 'Immediately', minutes: 0 },
                      { label: '5 mins', minutes: 5 },
                      { label: '15 mins', minutes: 15 },
                      { label: '30 mins', minutes: 30 },
                      { label: '1 hour', minutes: 60 },
                    ],
                  },
                ];

                const hasUnsavedSchedule =
                  JSON.stringify(emailScheduleDraft) !== JSON.stringify(siteContent.emailSchedule);

                return (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border-2 border-sky-200 space-y-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="space-y-0.5">
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900 flex flex-wrap items-center gap-2">
                          <Clock className="w-4 h-4 text-sky-600 shrink-0" />
                          <span>Edit When Client Emails Send</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 border border-sky-200 tabular-nums">
                            {enabledCount} / 2 active
                          </span>
                          {hasUnsavedSchedule && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                              Unsaved changes
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          Turn any client email on or off and pick the exact timing (checked automatically every minute on the server).
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={emailScheduleRunningDue || emailScheduleSaving}
                        onClick={() => void handleRunDueClientEmails()}
                        className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-sky-900 text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${emailScheduleRunningDue ? 'animate-spin' : ''}`} />
                        <span>{emailScheduleRunningDue ? 'Checking...' : 'Check & Send Due Now'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                      {scheduleRows.map((row) => {
                        const isEnabled = es[row.enabledKey];
                        const totalMinutes = es[row.minutesKey];
                        const hoursPart = Math.floor(totalMinutes / 60);
                        const minsPart = totalMinutes % 60;
                        const summaryLabel = !isEnabled
                          ? 'Turned OFF'
                          : totalMinutes === 0
                          ? `Sends immediately (${row.timingDirection})`
                          : `Sends ${formatEmailDelayText(totalMinutes)} ${row.timingDirection}`;

                        const setMinutes = (nextTotal: number) => {
                          const clamped = Math.max(0, Math.min(10080, Math.round(nextTotal)));
                          setEmailScheduleDraft((prev) => ({
                            ...prev,
                            [row.minutesKey]: clamped,
                          }));
                        };

                        return (
                          <div
                            key={row.id}
                            className={`p-3 rounded-xl border transition-colors space-y-2.5 ${
                              isEnabled
                                ? 'bg-white border-slate-200'
                                : 'bg-slate-100/80 border-slate-200/80 opacity-85'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-extrabold text-slate-900">{row.title}</p>
                                <p className="text-[11px] text-slate-500">{row.subtitle}</p>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={isEnabled}
                                onClick={() => {
                                  const next = {
                                    ...emailScheduleDraft,
                                    [row.enabledKey]: !emailScheduleDraft[row.enabledKey],
                                  };
                                  setEmailScheduleDraft(next);
                                  void handleSaveEmailSchedule(next);
                                }}
                                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-extrabold border cursor-pointer transition-colors ${
                                  isEnabled
                                    ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                                    : 'bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300'
                                }`}
                              >
                                {isEnabled ? 'ON' : 'OFF'}
                              </button>
                            </div>

                            <p
                              className={`text-[11px] font-bold ${
                                isEnabled ? 'text-sky-800' : 'text-slate-500'
                              }`}
                            >
                              {summaryLabel}
                            </p>

                            {isEnabled && (
                              <>
                                <div className="flex flex-wrap gap-1.5">
                                  {row.presets.map((preset) => {
                                    const active = totalMinutes === preset.minutes;
                                    return (
                                      <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => {
                                          const next = {
                                            ...emailScheduleDraft,
                                            [row.minutesKey]: preset.minutes,
                                          };
                                          setEmailScheduleDraft(next);
                                          void handleSaveEmailSchedule(next);
                                        }}
                                        className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                          active
                                            ? 'bg-sky-600 text-white border-sky-700'
                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                                        }`}
                                      >
                                        {preset.label}
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                                  <span className="font-semibold text-slate-600">Custom:</span>
                                  <label className="inline-flex items-center gap-1 font-bold text-slate-700">
                                    <input
                                      type="number"
                                      min={0}
                                      max={168}
                                      value={hoursPart}
                                      onChange={(e) => {
                                        const h = Math.max(0, Math.min(168, Number(e.target.value) || 0));
                                        setMinutes(h * 60 + minsPart);
                                      }}
                                      className="w-14 px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono text-xs tabular-nums"
                                    />
                                    <span>hrs</span>
                                  </label>
                                  <label className="inline-flex items-center gap-1 font-bold text-slate-700">
                                    <input
                                      type="number"
                                      min={0}
                                      max={59}
                                      value={minsPart}
                                      onChange={(e) => {
                                        const m = Math.max(0, Math.min(59, Number(e.target.value) || 0));
                                        setMinutes(hoursPart * 60 + m);
                                      }}
                                      className="w-14 px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono text-xs tabular-nums"
                                    />
                                    <span>mins</span>
                                  </label>
                                  <span className="text-slate-500">{row.timingDirection}</span>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={emailScheduleSaving}
                          onClick={() => void handleSaveEmailSchedule()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>
                            {emailScheduleSaving ? 'Saving Schedule...' : 'Save Client Email Timing'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={emailScheduleRunningDue}
                          onClick={() => void handleRunDueClientEmails()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${emailScheduleRunningDue ? 'animate-spin' : ''}`} />
                          <span>
                            {emailScheduleRunningDue ? 'Checking...' : 'Check & Send Due Now'}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={emailScheduleSaving}
                          onClick={() => {
                            setEmailScheduleDraft(DEFAULT_SITE_CONTENT.emailSchedule);
                            void handleSaveEmailSchedule(DEFAULT_SITE_CONTENT.emailSchedule);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          <span>Reset Defaults</span>
                        </button>
                      </div>
                    </div>

                    {emailScheduleFeedback && (
                      <div
                        role="status"
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                          emailScheduleFeedback.tone === 'ok'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        <span>{emailScheduleFeedback.text}</span>
                        <button
                          type="button"
                          onClick={() => setEmailScheduleFeedback(null)}
                          className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer shrink-0"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Client Email Delivery Health & Send Missing Emails Action */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-sky-50 to-emerald-50 border border-sky-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-blue-950 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Photo-Rich Client Email Template Active</span>
                  </p>
                  <p className="text-[11px] text-slate-700 leading-relaxed">
                    All client emails now feature the full-color driveway interior clean picture banner, verified status badges, elevated summary cards, and quick day-of reminders. If any client booked before, send all missing emails with one click!
                  </p>
                </div>
                <button
                  type="button"
                  disabled={missingEmailsBusy}
                  onClick={() => void handleSendMissingClientEmails()}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-sm cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{missingEmailsBusy ? 'Dispatching...' : 'Send All Client Emails (with Pictures)'}</span>
                </button>
              </div>

              {missingEmailsNotice && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                    missingEmailsNotice.tone === 'ok'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <span>{missingEmailsNotice.text}</span>
                  <button
                    type="button"
                    onClick={() => setMissingEmailsNotice(null)}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {ALL_EMAIL_CATALOG.map((item) => {
                  const isThisSending = emailBusy && testingEmailKind === item.kind;
                  const es = siteContent.emailSchedule;
                  let liveWhen = item.whenSent;
                  if (item.kind === 'client_booked') {
                    liveWhen = !es.clientBookedEnabled
                      ? 'Currently turned OFF in your Client Email Timing schedule above.'
                      : es.clientBookedDelayMinutes === 0
                      ? 'Sends immediately when a client submits a booking.'
                      : `Sends ${formatEmailDelayText(es.clientBookedDelayMinutes)} after a client submits a booking.`;
                  } else if (item.kind === 'client_confirm') {
                    liveWhen = !es.clientConfirmEnabled
                      ? 'Currently turned OFF in your Client Email Timing schedule above.'
                      : es.clientConfirmDelayMinutes === 0
                      ? 'Sends immediately when you click "Confirm Paid & Email Client" in Appointments.'
                      : `Sends ${formatEmailDelayText(es.clientConfirmDelayMinutes)} after you mark a booking Paid.`;
                  }
                  return (
                    <div
                      key={item.kind}
                      className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${item.cardClass}`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            {item.step}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${item.badgeClass}`}
                          >
                            {item.recipient}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-700 leading-snug">
                          <span className="font-bold text-slate-900">When:</span> {liveWhen}
                        </p>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          <span className="font-bold text-slate-800">Inside:</span> {item.whatItSays}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={emailBusy}
                        onClick={() => void handleTestEmail(item.kind)}
                        className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors disabled:opacity-60 ${item.btnClass}`}
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
                        <span>{isThisSending ? 'Sending test...' : item.buttonLabel}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {emailFeedback && (
                <div
                  role="status"
                  className={`text-xs font-bold rounded-xl px-3.5 py-2.5 border flex flex-wrap items-center justify-between gap-2 ${
                    emailFeedback.tone === 'ok'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <span>{emailFeedback.text}</span>
                  {emailFeedback.previewUrl && (
                    <a
                      href={emailFeedback.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 text-[11px] font-extrabold shrink-0"
                    >
                      <span>Open Email Preview</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {recentEmails.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Recent Email Alerts ({recentEmails.length})
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await fetch('/api/email/clear', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ password: ownerToken }),
                          });
                        } catch {
                          // Ignore clear error
                        }
                        setRecentEmails([]);
                      }}
                      className="text-[11px] font-bold text-slate-500 hover:text-rose-700 cursor-pointer"
                    >
                      Clear log
                    </button>
                  </div>
                  <ul className="space-y-2 max-h-64 overflow-y-auto">
                    {recentEmails.map((eml) => {
                      const badge = EMAIL_LOG_BADGE_MAP[eml.kind] ?? EMAIL_LOG_BADGE_MAP.test;
                      return (
                        <li
                          key={eml.id}
                          className={`px-3.5 py-2.5 rounded-xl border text-xs space-y-1.5 ${
                            eml.status === 'failed'
                              ? 'bg-rose-50 border-rose-200 text-rose-950'
                              : eml.kind === 'client_booked'
                              ? 'bg-cyan-50/70 border-cyan-200 text-slate-900'
                              : eml.kind === 'payment'
                              ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                              : eml.kind === 'cancelled'
                              ? 'bg-rose-50/60 border-rose-200 text-slate-900'
                              : eml.kind === 'client_confirm' || eml.kind === 'owner_reschedule'
                              ? 'bg-sky-50/80 border-sky-200 text-slate-900'
                              : eml.kind === 'reschedule'
                              ? 'bg-teal-50/80 border-teal-200 text-slate-900'
                              : 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${badge.style}`}
                              >
                                {badge.label}
                              </span>
                              <span className="font-extrabold">{eml.subject}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/90 border border-slate-200 text-slate-600">
                                To: {eml.to}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/80 border border-slate-200">
                                {eml.status === 'sent'
                                  ? `Sent (${eml.provider})`
                                  : eml.status === 'failed'
                                  ? 'Failed'
                                  : eml.provider === 'ethereal'
                                  ? 'Ethereal Preview'
                                  : 'Local Preview'}
                              </span>
                              {eml.previewUrl && (
                                <a
                                  href={eml.previewUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:underline"
                                >
                                  <span>View</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-700 whitespace-pre-line leading-snug">
                            {eml.text}
                          </p>
                          {eml.error && (
                            <p className="text-[11px] font-bold text-rose-700">
                              Error: {eml.error}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'email_customization' ? (
          <EmailCustomizationTab
            ownerPassword={ownerToken}
            onOpenAllEmailsTab={() => setActiveTab('emails')}
          />
        ) : activeTab === 'payments' ? (
          <div className="space-y-6">
            {/* Monzo.me Payment Link Setup */}
            {(() => {
              const hasSavedMonzo = hasValidMonzoLink(siteContent.monzoPayment.monzoMeInput);
              return (
                <section className="p-4 sm:p-5 rounded-3xl bg-white/95 border-2 border-rose-300 shadow-[0_6px_0_0_rgba(244,63,94,0.12)] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-extrabold text-slate-900 flex flex-wrap items-center gap-2">
                        <Smartphone className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Monzo.me Payment Link</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            hasSavedMonzo
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border-amber-300'
                          }`}
                        >
                          {hasSavedMonzo
                            ? `Active (${siteContent.monzoPayment.monzoMeInput.replace(/^https?:\/\//, '')})`
                            : 'Monzo.me Link Needed'}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Paste your <strong>Monzo.me</strong> link or username below. Right after booking, clients get a pre-filled <strong>£10 / £15 Monzo.me</strong> button with their booking reference—and you still confirm payment with one click to send their confirmation email.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('website')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Edit Payment &amp; Email Texts</span>
                    </button>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-rose-50/80 via-orange-50/50 to-amber-50/70 border border-rose-200 space-y-2.5">
                    <label
                      htmlFor="owner-monzo-me-link"
                      className="block text-xs font-extrabold text-rose-950"
                    >
                      Your Monzo.me Link or Username
                    </label>

                    <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                      <input
                        id="owner-monzo-me-link"
                        type="text"
                        maxLength={260}
                        value={monzoLinkInput}
                        onChange={(e) => setMonzoLinkInput(e.target.value)}
                        placeholder="e.g. https://monzo.me/baileysmith or baileysmith"
                        className="flex-1 px-3 py-2 rounded-xl border border-rose-300 bg-white text-xs sm:text-sm font-mono"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={monzoSaving}
                          onClick={() => void handleSaveMonzoLink(false)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>{monzoSaving ? 'Saving...' : 'Save Monzo.me Link'}</span>
                        </button>
                        {hasSavedMonzo && (
                          <button
                            type="button"
                            disabled={monzoSaving}
                            onClick={() => void handleSaveMonzoLink(true)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold cursor-pointer"
                          >
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {bankFeedback && (
                    <p
                      role="status"
                      className={`text-xs font-bold rounded-xl px-3.5 py-2 border ${
                        bankFeedback.tone === 'ok'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-amber-50 border-amber-300 text-amber-950'
                      }`}
                    >
                      {bankFeedback.text}
                    </p>
                  )}
                </section>
              );
            })()}
          </div>
        ) : activeTab === 'reviews' ? (
              <div className="bg-white/95 backdrop-blur-sm border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(245,158,11,0.16)] space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                      <Star className="w-6 h-6 text-amber-500 fill-amber-400" />
                      <span>Manage Client Reviews ({ownerReviews.length})</span>
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      View all client testimonials posted on your website and delete any unwanted reviews instantly.
                    </p>
                  </div>
                </div>

                {ownerReviewsLoading ? (
                  <div className="p-8 text-center text-sm text-slate-500">Loading reviews...</div>
                ) : ownerReviews.length === 0 ? (
                  <div className="p-8 text-center bg-amber-50/50 border-2 border-amber-200 rounded-2xl space-y-2">
                    <p className="font-display text-lg font-extrabold text-slate-900">No reviews found</p>
                    <p className="text-sm text-slate-600">When clients post reviews on your website, they will appear right here.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ownerReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-white border-2 border-amber-200 rounded-2xl p-5 space-y-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1" aria-label={`${rev.rating} stars`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            disabled={actionBusyId === rev.id}
                            onClick={() => handleDeleteReview(rev.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{actionBusyId === rev.id ? 'Deleting...' : 'Delete Review'}</span>
                          </button>
                        </div>

                        <p className="text-sm text-slate-700 italic">“{rev.comment}”</p>

                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                          <span className="font-bold text-slate-900">{rev.name}</span>
                          <span>·</span>
                          <span>{rev.street}</span>
                          <span>·</span>
                          <span>{rev.service}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeTab === 'videos' ? (
              <YouTubeVideosTab />
            ) : activeTab === 'website' ? (
              <Suspense
                fallback={
                  <div className="bg-white/95 border-2 border-emerald-300 rounded-3xl p-8 text-center text-sm font-semibold text-slate-600">
                    Loading Website Editor...
                  </div>
                }
              >
                <WebsiteEditorPanel ownerPassword={ownerToken} />
              </Suspense>
            ) : activeTab === 'clients' ? (
              /* Clients Directory Tab */
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/95 border-2 border-indigo-200 rounded-2xl p-4">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      placeholder="Search clients by name, email, phone, street, or car..."
                      className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                    />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                    {filteredClients.length} client(s)
                  </span>
                </div>

                {bookingsLoading ? (
                  <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-sm text-slate-500">
                    Loading clients...
                  </div>
                ) : filteredClients.length === 0 ? (
                  <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-center space-y-1.5">
                    <p className="font-display text-lg font-extrabold text-slate-900">
                      No matching clients found
                    </p>
                    <p className="text-sm text-slate-600">
                      Clients appear here automatically as soon as they book a clean.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredClients.map((client) => {
                      const isExpanded = expandedClientKey === client.key;
                      return (
                        <div
                          key={client.key}
                          className="bg-white/95 backdrop-blur-sm border-2 border-indigo-200 rounded-3xl p-6 space-y-4 shadow-[0_6px_0_0_rgba(79,70,229,0.1)]"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <h3 className="font-display text-xl font-extrabold text-slate-900">
                                {client.name}
                              </h3>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                                <a
                                  href={`tel:${client.phone}`}
                                  className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 hover:underline"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>{client.phone}</span>
                                </a>
                                <a
                                  href={`mailto:${client.email}`}
                                  className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>{client.email}</span>
                                </a>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums shrink-0">
                              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300">
                                {client.confirmedCount} Confirmed
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 border border-rose-300">
                                {client.cancelledCount} Cancelled
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-300">
                                {client.bookings.length} Total
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm pt-3 border-t border-slate-100">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <span className="font-semibold text-slate-800">
                                {client.addresses.join(' · ') || 'No address saved'}
                              </span>
                            </div>
                            <div className="flex items-start gap-2">
                              <Car className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                              <span className="font-semibold text-slate-800">
                                {client.cars.join(' · ') || 'No car saved'}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedClientKey(isExpanded ? null : client.key)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isExpanded
                                  ? 'Hide Appointments'
                                  : `Show All ${client.bookings.length} Appointment(s)`}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedClientFilter(client.key);
                                setBookingFilter('all');
                                setActiveTab('bookings');
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold cursor-pointer"
                            >
                              <CalendarClock className="w-3.5 h-3.5" />
                              <span>Open in Appointments Tab</span>
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="pt-3 border-t border-slate-200 space-y-2">
                              {client.bookings.map((b) => (
                                <div
                                  key={b.id}
                                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                                    b.status === 'cancelled'
                                      ? 'bg-rose-50/60 border-rose-200'
                                      : 'bg-sky-50/60 border-sky-200'
                                  }`}
                                >
                                  <div className="space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                          b.status === 'confirmed'
                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                                        }`}
                                      >
                                        {b.status}
                                      </span>
                                      <strong className="text-slate-900">
                                        {formatFriendlyDate(b.date)} at {b.startTime}
                                      </strong>
                                      <span className="text-slate-600">· {b.service}</span>
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                          b.paymentStatus === 'paid'
                                            ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                            : 'bg-amber-100 text-amber-900 border-amber-300'
                                        }`}
                                      >
                                        {b.paymentStatus === 'paid'
                                          ? `Paid (£${b.priceGBP})`
                                          : `Unconfirmed · Ref ${b.paymentReference}`}
                                      </span>
                                    </div>
                                    <p className="text-slate-600">
                                      {b.carMakeModel} · {b.houseNumber} {b.street}
                                    </p>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 self-start sm:self-auto">
                                    {b.status === 'confirmed' && (
                                      <>
                                        {b.paymentStatus !== 'paid' && (
                                          <button
                                            type="button"
                                            disabled={actionBusyId === b.id}
                                            onClick={() => void handleConfirmPayment(b, 'paid')}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                                          >
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            <span>Confirm Paid &amp; Email</span>
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          disabled={actionBusyId === b.id}
                                          onClick={() => void handleCancelBooking(b)}
                                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-900 text-xs font-bold cursor-pointer"
                                        >
                                          <XCircle className="w-3.5 h-3.5" />
                                          <span>
                                            {actionBusyId === b.id ? 'Cancelling...' : 'Cancel'}
                                          </span>
                                        </button>
                                      </>
                                    )}
                                    {deletingBookingId === b.id ? (
                                      <>
                                        <button
                                          type="button"
                                          disabled={actionBusyId === b.id}
                                          onClick={() => void handleDeleteSingleBooking(b)}
                                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                          <span>
                                            {actionBusyId === b.id ? 'Removing...' : 'Confirm Remove'}
                                          </span>
                                        </button>
                                        <button
                                          type="button"
                                          disabled={actionBusyId === b.id}
                                          onClick={() => setDeletingBookingId(null)}
                                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                                        >
                                          Keep
                                        </button>
                                      </>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={actionBusyId === b.id}
                                        onClick={() => setDeletingBookingId(b.id)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-800 text-xs font-bold cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        <span>Remove</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : activeTab === 'bookings' ? (
              <section className="space-y-4">
                {/* Filter & Search Bar */}
                <div className="space-y-3 bg-white/95 border-2 border-sky-200 rounded-2xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'all', label: `All Appointments (${bookingCounts.total})` },
                          { id: 'needs_confirm', label: `Needs Confirm (${bookingCounts.needsConfirm})` },
                          { id: 'confirmed', label: `Active Slots (${bookingCounts.confirmed})` },
                          { id: 'cancelled', label: `Cancelled (${bookingCounts.cancelled})` },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setBookingFilter(f.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer border tabular-nums ${
                            bookingFilter === f.id
                              ? f.id === 'cancelled'
                                ? 'bg-rose-100 text-rose-900 border-rose-400'
                                : f.id === 'needs_confirm'
                                ? 'bg-amber-100 text-amber-950 border-amber-400'
                                : f.id === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                                : 'bg-sky-100 text-blue-800 border-sky-400'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                        {sortedBookings.length} shown
                      </span>
                      {bookingCounts.cancelled > 0 && (
                        <button
                          type="button"
                          disabled={bulkDeleting}
                          onClick={() => setConfirmClearMode('cancelled')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Clear Cancelled ({bookingCounts.cancelled})</span>
                        </button>
                      )}
                      {bookings.length > 0 && (
                        <button
                          type="button"
                          disabled={bulkDeleting}
                          onClick={() => setConfirmClearMode('all')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-900 text-xs font-bold cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove All Booking Evidence</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {confirmClearMode && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-950"
                    >
                      <span className="font-bold">
                        {confirmClearMode === 'all'
                          ? `Permanently delete ALL ${bookings.length} booking(s), calendar locks, session alerts, and email logs?`
                          : `Permanently remove all ${bookingCounts.cancelled} cancelled booking(s)?`}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={bulkDeleting}
                          onClick={() => void handleClearBookingsHistory(confirmClearMode)}
                          className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold cursor-pointer disabled:opacity-60"
                        >
                          {bulkDeleting ? 'Removing...' : 'Yes, Remove Permanently'}
                        </button>
                        <button
                          type="button"
                          disabled={bulkDeleting}
                          onClick={() => setConfirmClearMode(null)}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Filter appointments by client, car, street, date, or payment ref..."
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={missingEmailsBusy}
                      onClick={() => void handleSendMissingClientEmails()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shrink-0 disabled:opacity-50 shadow-xs"
                      title="Send photo-rich booking and confirmation emails to any clients who haven't received them yet"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{missingEmailsBusy ? 'Dispatching...' : 'Send All Client Emails (with Pictures)'}</span>
                    </button>
                    {selectedClientRecord && (
                      <button
                        type="button"
                        onClick={() => setSelectedClientFilter(null)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 text-indigo-900 text-xs font-bold cursor-pointer shrink-0"
                      >
                        <span>Client: {selectedClientRecord.name}</span>
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {paymentEmailNotice && (
                  <div
                    role="status"
                    className={`p-4 rounded-2xl border-2 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2 ${
                      paymentEmailNotice.tone === 'ok'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>{paymentEmailNotice.text}</span>
                    </div>
                    {paymentEmailNotice.previewUrl && (
                      <a
                        href={paymentEmailNotice.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-amber-300 text-amber-950 hover:bg-amber-100 text-xs font-extrabold shrink-0"
                      >
                        <span>Open Client Email Preview</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                {actionMessage && (
                  <div
                    role="status"
                    className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-sm font-bold text-emerald-900 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{actionMessage}</span>
                  </div>
                )}

                {actionError && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-sm font-bold text-red-900 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{actionError}</span>
                  </div>
                )}

                {bookingsLoading ? (
                  <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-sm text-slate-500">
                    Loading bookings...
                  </div>
                ) : sortedBookings.length === 0 ? (
                  <div className="bg-white/95 border-2 border-sky-200 rounded-3xl p-8 text-center space-y-1.5">
                    <p className="font-display text-lg font-extrabold text-slate-900">
                      No appointments in this view
                    </p>
                    <p className="text-sm text-slate-600">
                      When neighbours book or cancel a clean, every appointment appears right here!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedBookings.map((b) => {
                      const paymentLabel = formatPaymentStatusLabel(b.paymentStatus);
                      return (
                        <div
                          key={b.id}
                          className={`bg-white/95 backdrop-blur-sm border-2 rounded-3xl p-6 space-y-4 shadow-[0_6px_0_0_rgba(14,165,233,0.14)] ${
                            b.status === 'cancelled'
                              ? 'border-rose-200 opacity-95'
                              : b.paymentStatus !== 'paid'
                              ? 'border-amber-300'
                              : 'border-emerald-300'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold uppercase ${
                                    b.status === 'cancelled'
                                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                                      : b.paymentStatus === 'paid'
                                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                                  }`}
                                >
                                  {b.status === 'cancelled'
                                    ? 'Cancelled'
                                    : b.paymentStatus === 'paid'
                                    ? 'Confirmed & Paid'
                                    : 'Unconfirmed Hold'}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${
                                    b.status === 'cancelled' && b.paymentStatus === 'paid'
                                      ? 'bg-rose-50 text-rose-900 border-rose-200'
                                      : b.paymentStatus === 'paid'
                                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                      : b.paymentStatus === 'pending_owner_confirm'
                                      ? 'bg-amber-100 text-amber-950 border-amber-400'
                                      : 'bg-slate-100 text-slate-800 border-slate-300'
                                  }`}
                                >
                                  {b.status === 'cancelled' && b.paymentStatus === 'paid'
                                    ? `Paid (£${b.priceGBP}) · Non-Refundable Cancellation`
                                    : `${paymentLabel} · £${b.priceGBP} · ${formatPaymentMethodLabel(b.paymentMethod)}`}
                                </span>
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200">
                                  Ref: {b.paymentReference}
                                </span>
                                <span className="font-display text-lg font-extrabold text-slate-900">
                                  {b.name}
                                </span>
                              </div>
                              <p className="mt-1 font-display text-sm font-bold text-blue-700 flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                <span>
                                  {formatFriendlyDate(b.date)} at {b.startTime} · {b.service}
                                </span>
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2 shrink-0">
                              {b.status === 'confirmed' && b.paymentStatus !== 'paid' && (
                                <button
                                  type="button"
                                  disabled={actionBusyId === b.id}
                                  onClick={() => void handleConfirmPayment(b, 'paid')}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50 shadow-xs"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>
                                    {actionBusyId === b.id
                                      ? 'Confirming...'
                                      : 'Confirm Paid & Email Client'}
                                  </span>
                                </button>
                              )}
                              {b.status === 'confirmed' && b.paymentStatus === 'paid' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={actionBusyId === b.id}
                                    onClick={() => void handleConfirmPayment(b, 'paid', true)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Resend Confirm Email</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={actionBusyId === b.id}
                                    onClick={() =>
                                      void handleConfirmPayment(b, 'awaiting_payment')
                                    }
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-50"
                                  >
                                    <span>Mark Unconfirmed</span>
                                  </button>
                                </>
                              )}
                              {b.status === 'confirmed' && (
                                <button
                                  type="button"
                                  disabled={actionBusyId === b.id}
                                  onClick={() => void handleCancelBooking(b)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-900 text-xs font-bold cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>
                                    {actionBusyId === b.id
                                      ? 'Cancelling...'
                                      : 'Cancel Booking'}
                                  </span>
                                </button>
                              )}
                              {deletingBookingId === b.id ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={actionBusyId === b.id}
                                    onClick={() => void handleDeleteSingleBooking(b)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>
                                      {actionBusyId === b.id ? 'Removing...' : 'Confirm Remove'}
                                    </span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={actionBusyId === b.id}
                                    onClick={() => setDeletingBookingId(null)}
                                    className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                                  >
                                    Keep
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={actionBusyId === b.id}
                                  onClick={() => setDeletingBookingId(b.id)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-800 text-xs font-bold cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Remove Record</span>
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm pt-3 border-t border-slate-100">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <span className="font-semibold text-slate-800">
                                {b.houseNumber} {b.street}
                              </span>
                            </div>
                            <div className="flex items-start gap-2">
                              <Car className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
                              <span className="font-semibold text-slate-800">
                                {b.carMakeModel}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              <a
                                href={`tel:${b.phone}`}
                                className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 hover:underline"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                {b.phone}
                              </a>
                              <a
                                href={`mailto:${b.email}`}
                                className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                {b.email}
                              </a>
                            </div>
                          </div>

                          {b.notes && (
                            <p className="text-xs bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 text-slate-700">
                              <strong>Customer note:</strong> {b.notes}
                            </p>
                          )}

                          {/* Client Email Journey (2 Essential Steps) & Manual Send Controls */}
                          {(() => {
                            const cfg = siteContent.emailSchedule;
                            const isPaid = b.paymentStatus === 'paid';

                            // 1. Booked + Monzo Link
                            const bookedSent = b.clientBookedEmailSent === true;
                            const bookedDelay = cfg.clientBookedDelayMinutes ?? 0;
                            const bookedTargetMs = b.createdAtMs + bookedDelay * 60 * 1000;
                            const bookedDue =
                              !bookedSent && cfg.clientBookedEnabled && bookedTargetMs <= Date.now();

                            // 2. Official Confirmation
                            const confirmSent = b.clientConfirmEmailSent === true;
                            const confirmBaseMs = b.paymentConfirmedAtMs || b.createdAtMs;
                            const confirmDelay = cfg.clientConfirmDelayMinutes ?? 0;
                            const confirmTargetMs = confirmBaseMs + confirmDelay * 60 * 1000;
                            const confirmDue =
                              !confirmSent &&
                              isPaid &&
                              cfg.clientConfirmEnabled &&
                              confirmTargetMs <= Date.now();

                            const sentCount = [bookedSent, confirmSent].filter(Boolean).length;

                            return (
                              <div className="pt-3 border-t border-slate-200/80 bg-slate-50/70 -mx-6 -mb-6 px-6 py-3.5 rounded-b-3xl">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2.5">
                                  <div className="flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-violet-600" />
                                    <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-800">
                                      Client Email Journey ({sentCount}/2 Sent)
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-slate-500">
                                    Follows your Email Schedule · Click Send Now anytime to deliver immediately
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {/* Step 1: Booked + Link */}
                                  <div className="bg-white border border-slate-200 rounded-xl p-2.5 flex flex-col justify-between gap-2 shadow-xs">
                                    <div>
                                      <div className="flex items-center justify-between gap-1 mb-1">
                                        <span className="text-[11px] font-bold text-slate-700">
                                          1. Booking Link
                                        </span>
                                        {bookedSent ? (
                                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200">
                                            <CheckCircle2 className="w-2.5 h-2.5" /> Sent
                                          </span>
                                        ) : !cfg.clientBookedEnabled ? (
                                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                                            Disabled
                                          </span>
                                        ) : bookedDue ? (
                                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                                            Due now
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-semibold text-cyan-800 bg-cyan-50 px-1.5 py-0.5 rounded-md border border-cyan-200">
                                            {bookedDelay === 0
                                              ? 'Instant'
                                              : formatCountdown(bookedTargetMs)}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[10px] text-slate-500 leading-tight">
                                        {bookedSent
                                          ? 'Sent to customer'
                                          : bookedDelay === 0
                                          ? 'Instant on booking'
                                          : `Delayed ${bookedDelay}m`}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      disabled={actionBusyId === `${b.id}:client_booked`}
                                      onClick={() =>
                                        void handleSendClientEmailForBooking(b, 'client_booked')
                                      }
                                      className={`w-full py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                                        bookedSent
                                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                          : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                                      }`}
                                    >
                                      <Send className="w-2.5 h-2.5" />
                                      <span>
                                        {actionBusyId === `${b.id}:client_booked`
                                          ? 'Sending...'
                                          : bookedSent
                                          ? 'Resend'
                                          : 'Send Now'}
                                      </span>
                                    </button>
                                  </div>

                                  {/* Step 2: Official Confirmation */}
                                  <div className="bg-white border border-slate-200 rounded-xl p-2.5 flex flex-col justify-between gap-2 shadow-xs">
                                    <div>
                                      <div className="flex items-center justify-between gap-1 mb-1">
                                        <span className="text-[11px] font-bold text-slate-700">
                                          2. Confirmed
                                        </span>
                                        {confirmSent ? (
                                          <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200">
                                            <CheckCircle2 className="w-2.5 h-2.5" /> Sent
                                          </span>
                                        ) : !isPaid ? (
                                          <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                                            Awaiting Paid
                                          </span>
                                        ) : !cfg.clientConfirmEnabled ? (
                                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-md">
                                            Disabled
                                          </span>
                                        ) : confirmDue ? (
                                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                                            Due now
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-semibold text-sky-800 bg-sky-50 px-1.5 py-0.5 rounded-md border border-sky-200">
                                            {confirmDelay === 0
                                              ? 'Instant'
                                              : formatCountdown(confirmTargetMs)}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[10px] text-slate-500 leading-tight">
                                        {confirmSent
                                          ? 'Receipt & slot locked'
                                          : !isPaid
                                          ? 'Sends once marked Paid'
                                          : confirmDelay === 0
                                          ? 'Instant on Paid'
                                          : `Delay: ${confirmDelay}m`}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      disabled={actionBusyId === `${b.id}:client_confirm`}
                                      onClick={() =>
                                        void handleSendClientEmailForBooking(b, 'client_confirm')
                                      }
                                      className={`w-full py-1 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                                        confirmSent
                                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                                      }`}
                                    >
                                      <Send className="w-2.5 h-2.5" />
                                      <span>
                                        {actionBusyId === `${b.id}:client_confirm`
                                          ? 'Sending...'
                                          : confirmSent
                                          ? 'Resend'
                                          : 'Send Now'}
                                      </span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              /* Availability Editor Tab */
              <form
                onSubmit={handleSaveSchedule}
                className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.16)] space-y-6"
              >
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 animate-gradient-flow"
                />
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-500" />
                      <span>Edit When You Are Available</span>
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      Choose exact dates and start times (TidyCal style), or set a recurring weekly schedule.
                    </p>
                  </div>
                  <a
                    href="#book"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 shrink-0"
                  >
                    <span>View Booking Page →</span>
                  </a>
                </div>

                {/* Availability Mode Selector */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50 to-purple-50 border-2 border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                      1. Choose How You Offer Bookings
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      {schedule.availabilityMode === 'weekly' ? 'Weekly Recurring' : '🎯 Specific Dates Only'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSetMode('specific_dates')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        schedule.availabilityMode !== 'weekly'
                          ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-300'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm sm:text-base flex items-center gap-1.5">
                          <span>🎯 Specific Dates Only (TidyCal Style)</span>
                        </span>
                        {schedule.availabilityMode !== 'weekly' && (
                          <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                        )}
                      </div>
                      <p className={`mt-1.5 text-xs leading-relaxed ${schedule.availabilityMode !== 'weekly' ? 'text-blue-100' : 'text-slate-600'}`}>
                        <strong>Recommended:</strong> Only the exact dates &amp; times you pick below are shown to clients. <strong>Any unpicked date or time is strictly closed.</strong>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSetMode('weekly')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        schedule.availabilityMode === 'weekly'
                          ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-300'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm sm:text-base flex items-center gap-1.5">
                          <span>📅 Weekly Recurring Schedule</span>
                        </span>
                        {schedule.availabilityMode === 'weekly' && (
                          <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                        )}
                      </div>
                      <p className={`mt-1.5 text-xs leading-relaxed ${schedule.availabilityMode === 'weekly' ? 'text-blue-100' : 'text-slate-600'}`}>
                        Repeats every week on your selected weekdays (e.g. Mon–Sat).
                      </p>
                    </button>
                  </div>
                </div>

                {/* Specific Dates & Custom Times (Primary Builder) */}
                <div className="p-5 sm:p-6 rounded-2xl bg-sky-50/90 border-2 border-sky-300 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        <span>Specific Dates &amp; Times Builder</span>
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                        {schedule.availabilityMode !== 'weekly'
                          ? 'Pick an exact date and choose your start times. Only this date and these times will be available to clients.'
                          : 'Overrides normal weekly hours on this specific calendar date.'}
                      </p>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-bold text-slate-500 mr-1">Quick pick:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setOverrideDateInput(formatIsoDateLocal(new Date()));
                          if (overrideTimes.length === 0) setOverrideTimes(['10:00', '14:00']);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-sky-300 text-xs font-bold text-blue-700 hover:bg-sky-100 cursor-pointer"
                      >
                        ⚡ Today ({formatFriendlyDate(formatIsoDateLocal(new Date())).split(' ')[1]} {formatFriendlyDate(formatIsoDateLocal(new Date())).split(' ')[2]})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const tom = new Date(Date.now() + 86400000);
                          setOverrideDateInput(formatIsoDateLocal(tom));
                          if (overrideTimes.length === 0) setOverrideTimes(['10:00', '14:00']);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white border border-sky-300 text-xs font-bold text-blue-700 hover:bg-sky-100 cursor-pointer"
                      >
                        ⚡ Tomorrow
                      </button>
                    </div>
                  </div>

                  {/* TidyCal Style Multi-Date Picker Grid */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <label className="block text-xs font-bold text-slate-700">
                        1. Select multiple dates you are available on (TidyCal style):
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            // Select next 7 upcoming dates
                            setSelectedMultiDates(upcomingDates.slice(0, 7));
                          }}
                          className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                        >
                          Select next 7 days
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => setSelectedMultiDates([])}
                          className="text-[11px] font-bold text-slate-500 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 max-h-56 overflow-y-auto p-1.5 rounded-2xl bg-white border-2 border-sky-200">
                      {upcomingDates.map((iso) => {
                        const isSelected = selectedMultiDates.includes(iso);
                        const { weekday, dayNum, month } = formatShortChipDate(iso);
                        return (
                          <button
                            key={iso}
                            type="button"
                            onClick={() => toggleMultiDate(iso)}
                            className={`p-2 rounded-xl border-2 text-center transition-all cursor-pointer ${
                              isSelected
                                ? 'border-blue-600 bg-blue-600 text-white shadow-sm ring-2 ring-blue-300'
                                : 'border-sky-100 bg-sky-50/50 hover:border-blue-400 hover:bg-sky-100 text-slate-900'
                            }`}
                          >
                            <span className="block text-[10px] font-bold uppercase">
                              {weekday}
                            </span>
                            <span className="block font-mono text-sm font-extrabold tabular-nums">
                              {dayNum}
                            </span>
                            <span className="block text-[10px] font-semibold">
                              {month}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {selectedMultiDates.length > 0 && (
                      <p className="mt-2 text-xs font-bold text-blue-800 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200">
                        Selected {selectedMultiDates.length} date(s): {selectedMultiDates.map(d => formatFriendlyDate(d)).join(', ')}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="block text-xs font-bold text-slate-700 mb-2">
                      2. Choose availability hours or start times for these selected dates:
                    </p>
                    <div className="grid grid-cols-3 gap-1.5 max-w-sm">
                      {(
                        [
                          { id: 'times', label: 'Exact Times' },
                          { id: 'window', label: 'Hour Range' },
                          { id: 'closed', label: 'Closed Day' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setOverrideMode(opt.id)}
                          className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                            overrideMode === opt.id
                              ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                              : 'bg-white text-slate-700 border-sky-200 hover:border-blue-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {overrideMode === 'times' && (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="text-xs font-bold text-slate-700">
                          3. Toggle exact start times for all selected dates:
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setOverrideTimes(['09:00', '10:00', '11:00', '13:00', '14:00', '15:00'])}
                            className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
                          >
                            Select standard day
                          </button>
                          <span className="text-slate-300">|</span>
                          <button
                            type="button"
                            onClick={() => setOverrideTimes([])}
                            className="text-[11px] font-bold text-slate-500 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ALL_POSSIBLE_START_HOURS.map((h) => {
                          const hhmm = minutesToTimeString(h * 60);
                          const active = overrideTimes.includes(hhmm);
                          return (
                            <button
                              key={hhmm}
                              type="button"
                              onClick={() => toggleOverrideTime(hhmm)}
                              className={`px-3.5 py-2 rounded-xl border-2 text-xs font-bold tabular-nums cursor-pointer transition-all ${
                                active
                                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs ring-1 ring-emerald-300'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:bg-sky-50'
                              }`}
                            >
                              {hhmm}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {overrideMode === 'window' && (
                    <div className="grid grid-cols-2 gap-3 max-w-md">
                      <div>
                        <label className="block text-xs font-bold text-slate-700">From</label>
                        <select
                          value={overrideStartHour}
                          onChange={(e) => setOverrideStartHour(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-sky-200 bg-white text-xs font-bold"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 7).map((h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700">Until</label>
                        <select
                          value={overrideEndHour}
                          onChange={(e) => setOverrideEndHour(Number(e.target.value))}
                          className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-sky-200 bg-white text-xs font-bold"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 10).map((h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={savingSchedule}
                      onClick={applyMultiDateOverrides}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white text-sm font-extrabold cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.25)]"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>{savingSchedule ? 'Publishing...' : `Apply to ${selectedMultiDates.length} Selected Date(s) & Publish`}</span>
                    </button>
                    <span className="text-xs text-slate-600 font-medium">
                      TidyCal style: Any unpicked date or time is strictly closed.
                    </span>
                  </div>

                  {/* Active Specific Dates List */}
                  {Object.keys(schedule.dateOverrides).length > 0 ? (
                    <div className="pt-4 border-t border-sky-200 space-y-2.5">
                      <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                        Active Dates Configured ({Object.keys(schedule.dateOverrides).length}):
                      </p>
                      <div className="space-y-2">
                        {Object.entries(schedule.dateOverrides)
                          .sort(([a], [b]) => a.localeCompare(b))
                          .map(([dateKey, ov]) => (
                            <div
                              key={dateKey}
                              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white border border-sky-200 shadow-xs text-xs"
                            >
                              <div className="font-semibold text-slate-800">
                                <strong className="font-mono text-slate-950 text-sm">{dateKey}</strong>{' '}
                                <span className="text-slate-600 font-bold">({formatFriendlyDate(dateKey)})</span>
                                {' · '}
                                {ov.mode === 'closed' ? (
                                  <span className="text-rose-700 font-bold">Closed all day</span>
                                ) : ov.allowedTimes.length > 0 ? (
                                  <span className="text-emerald-700 font-bold tabular-nums">
                                    Start times: {ov.allowedTimes.join(', ')}
                                  </span>
                                ) : (
                                  <span className="text-blue-700 font-bold tabular-nums">
                                    Hours: {String(ov.startHour).padStart(2, '0')}:00 –{' '}
                                    {String(ov.endHour).padStart(2, '0')}:00
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => editDateOverride(dateKey, ov)}
                                  className="text-blue-700 hover:underline font-bold cursor-pointer px-2 py-1 rounded hover:bg-blue-50"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeDateOverride(dateKey)}
                                  className="text-rose-600 hover:text-rose-800 cursor-pointer p-1 rounded hover:bg-rose-50"
                                  aria-label={`Remove rule for ${dateKey}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-sky-200 text-xs text-slate-500 italic">
                      No specific dates added yet. Pick a date above and tap "Save &amp; Publish to Live Calendar".
                    </div>
                  )}
                </div>

                {/* Weekly Settings (Visible when Weekly mode is selected) */}
                {schedule.availabilityMode === 'weekly' && (
                  <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-5">
                    <div>
                      <h3 className="font-display text-base font-extrabold text-slate-900">
                        Weekly Recurring Settings
                      </h3>
                      <p className="text-xs text-slate-600">
                        Choose the days and hours that repeat each week.
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-slate-700 mb-2">
                        Which weekdays are you available?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {WEEKDAY_LABELS.map((w) => {
                          const active = schedule.enabledWeekdays.includes(w.day);
                          return (
                            <button
                              key={w.day}
                              type="button"
                              onClick={() => toggleWeekday(w.day)}
                              className={`px-4 py-2 rounded-xl border-2 text-xs font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {w.full}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="av-start" className="block text-xs font-bold text-slate-700">
                          Earliest start time
                        </label>
                        <select
                          id="av-start"
                          value={schedule.startHour}
                          onChange={(e) =>
                            setSchedule((p) => ({ ...p, startHour: Number(e.target.value) }))
                          }
                          className="mt-1 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-xs font-bold bg-white"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 7).map((h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="av-end" className="block text-xs font-bold text-slate-700">
                          Latest finish time
                        </label>
                        <select
                          id="av-end"
                          value={schedule.endHour}
                          onChange={(e) =>
                            setSchedule((p) => ({ ...p, endHour: Number(e.target.value) }))
                          }
                          className="mt-1 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-xs font-bold bg-white"
                        >
                          {Array.from({ length: 12 }, (_, i) => i + 10).map((h) => (
                            <option key={h} value={h}>
                              {String(h).padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Blocked Dates */}
                    <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2">
                      <p className="text-xs font-extrabold text-rose-950">
                        Block specific dates (Away / Off)
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={newBlockedDate}
                          onChange={(e) => setNewBlockedDate(e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-xl border border-rose-300 bg-white text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={addBlockedDate}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Block</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {schedule.blockedDates.map((d) => (
                          <span
                            key={d}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white border border-rose-300 text-xs font-bold text-rose-900"
                          >
                            <span>{d}</span>
                            <button
                              type="button"
                              onClick={() => removeBlockedDate(d)}
                              className="text-rose-600 hover:text-rose-800 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Gap & Notice Settings */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-indigo-50/80 border-2 border-indigo-200">
                  <div>
                    <label htmlFor="av-gap" className="block text-xs font-extrabold text-slate-900">
                      Gap between bookings (Buffer time)
                    </label>
                    <p className="text-[11px] text-slate-600 mb-1.5">
                      Rest or travel time required between cleans.
                    </p>
                    <select
                      id="av-gap"
                      value={schedule.bookingGapMinutes ?? 30}
                      onChange={(e) =>
                        setSchedule((p) => ({ ...p, bookingGapMinutes: Number(e.target.value) }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-indigo-300 bg-white text-xs font-bold"
                    >
                      <option value={0}>0 minutes (Back-to-back)</option>
                      <option value={15}>15 minutes buffer</option>
                      <option value={30}>30 minutes buffer (Recommended)</option>
                      <option value={45}>45 minutes buffer</option>
                      <option value={60}>60 minutes buffer (1 hour)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="av-notice" className="block text-xs font-extrabold text-slate-900">
                      Minimum notice required
                    </label>
                    <p className="text-[11px] text-slate-600 mb-1.5">
                      Prevent last-minute bookings.
                    </p>
                    <select
                      id="av-notice"
                      value={schedule.minNoticeHours ?? 3}
                      onChange={(e) =>
                        setSchedule((p) => ({ ...p, minNoticeHours: Number(e.target.value) }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-indigo-300 bg-white text-xs font-bold"
                    >
                      <option value={1}>1 hour notice</option>
                      <option value={2}>2 hours notice</option>
                      <option value={3}>3 hours notice (Recommended)</option>
                      <option value={6}>6 hours notice</option>
                      <option value={12}>12 hours notice</option>
                      <option value={24}>24 hours notice (1 day)</option>
                    </select>
                  </div>
                </div>

                {/* Booking Page Notice */}
                <div>
                  <label htmlFor="av-notice" className="block text-xs font-bold text-slate-800">
                    Booking calendar note shown to customers
                  </label>
                  <input
                    id="av-notice"
                    type="text"
                    maxLength={200}
                    value={schedule.holidayNotice}
                    onChange={(e) =>
                      setSchedule((p) => ({ ...p, holidayNotice: e.target.value }))
                    }
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-xs sm:text-sm bg-white"
                  />
                </div>

                {scheduleErrorMsg && (
                  <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800">
                    {scheduleErrorMsg}
                  </p>
                )}
                {scheduleSavedMsg && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center justify-between gap-3">
                    <span>{scheduleSavedMsg}</span>
                    <a
                      href="#book"
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                    >
                      View Live →
                    </a>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    disabled={savingSchedule}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 text-white font-bold text-sm cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)]"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingSchedule ? 'Saving...' : 'Save All Settings'}</span>
                  </motion.button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
