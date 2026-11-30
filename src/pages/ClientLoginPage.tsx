import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cloud,
  CloudRain,
  CloudSun,
  Edit3,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareOff,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import {
  formatFriendlyDate,
  parseLondonDateTimeMs,
  getCandidateTimeSlotsForDate,
  getUpcomingDates,
} from '../utils/bookingSchedule';
import {
  buildCancelMessageText,
  buildNotifyEmailHref,
} from '../utils/smsNotify';
import { NotifyOwnerActions } from '../components/NotifyOwnerActions';
import {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  generatePaymentReference,
  normalizePaymentStatus,
  type PaymentStatus,
} from '../utils/monzo';
import { InAppPaymentBox } from '../components/InAppPaymentBox';
import { ClientPortalCustomizerDrawer } from '../components/ClientPortalCustomizerDrawer';
import {
  type ClientPortalPreferences,
  getPortalCanvasStyle,
  getPortalCardClass,
  getPortalFontFamilies,
  loadClientPortalPrefs,
  type PortalWidgetId,
  resetClientPortalPrefs,
  resolveAccentPalette,
  saveClientPortalPrefs,
} from '../utils/clientPortalTheme';
import { notifyClientSessionChanged } from '../utils/clientSession';
import { getOwnerToken, setOwnerToken } from '../utils/ownerAuthMemory';
import { TopLoyalClientsLeaderboard } from '../components/TopLoyalClientsLeaderboard';

interface ClientLoginPageProps {
  onNavigate: (page: PageId) => void;
}

interface ClientBooking {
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
  cancelToken: string;
  paymentMethod?: string;
  paymentStatus?: PaymentStatus;
  paymentReference?: string;
}

type ClientSession =
  | {
      mode: 'client';
      email: string;
      phone: string;
      name?: string;
    }
  | {
      mode: 'owner';
      ownerPassword: string;
    };

interface DailyWeatherItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  rainChance: number;
}

interface ClientAccountGroup {
  key: string;
  name: string;
  email: string;
  phone: string;
  activeCount: number;
  totalCount: number;
}

interface ClientReviewItem {
  id: string;
  name: string;
  street: string;
  service: string;
  rating: number;
  comment: string;
  allowComments: boolean;
  createdAtMs: number;
}

const CLIENT_SESSION_KEY = 'bailey_client_session_v1';
const CLIENT_PREFILL_KEY = 'bailey_client_prefill_v1';

const PREP_CHECKLIST_ITEMS: readonly { id: string; label: string; detail: string }[] = [
  {
    id: 'items',
    label: 'Remove personal items & rubbish',
    detail: 'Tell Bailey in your booking notes which car items (cables, child seats) to leave inside.',
  },
  {
    id: 'park',
    label: 'Park safely off the road',
    detail: 'Park on your driveway or off the street so all doors can open safely.',
  },
  {
    id: 'handbrake',
    label: 'Leave the handbrake firmly on',
    detail: 'Important safety check before Bailey gets to work.',
  },
  {
    id: 'keys',
    label: 'Unlock the car & keep keys indoors',
    detail: 'Just leave the doors unlocked and keep your keys safely inside your house.',
  },
  {
    id: 'power',
    label: 'Plug socket accessible & adult at home',
    detail: 'Bailey brings a long extension cord and needs an adult home during the clean.',
  },
  {
    id: 'payment',
    label: 'Monzo.me payment confirmed',
    detail: 'Your slot holds while you pay £10 or £15 via Bailey’s Monzo.me link and he confirms receipt.',
  },
];

function normalizePhoneKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0044') && digits.length >= 13) return `0${digits.slice(4)}`;
  if (digits.startsWith('44') && digits.length >= 11) return `0${digits.slice(2)}`;
  return digits;
}

function readStoredClientSession(): ClientSession | null {
  const memToken = getOwnerToken();
  if (memToken) {
    return { mode: 'owner', ownerPassword: memToken };
  }
  try {
    const raw = sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.email === 'string' && typeof parsed.phone === 'string') {
      return { mode: 'client', email: parsed.email, phone: parsed.phone };
    }
    return null;
  } catch {
    return null;
  }
}

function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs;
  if (diff <= 0) return 'Starting now / completed';
  const totalMins = Math.floor(diff / 60_000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m away`;
  if (hours > 0) return `${hours}h ${mins}m away`;
  return `${mins}m away`;
}

function summarizeWeatherCode(code: number): {
  label: string;
  tip: string;
  tone: 'great' | 'okay' | 'wet';
} {
  if (code === 0 || code === 1 || code === 2) {
    return {
      label: code === 0 ? 'Clear & sunny' : 'Bright & partly cloudy',
      tip: 'Dry driveway conditions — ideal for opening all doors and hoovering.',
      tone: 'great',
    };
  }
  if (code === 3 || code === 45 || code === 48) {
    return {
      label: code === 3 ? 'Dry & cloudy' : 'Misty / overcast',
      tip: 'Dry enough for interior cleaning with zero sun glare on your dashboard screen.',
      tone: 'okay',
    };
  }
  return {
    label: code >= 95 ? 'Thunderstorms forecast' : 'Rain showers possible',
    tip: 'If it pours heavily outdoors, you can cancel for free anytime or contact Bailey to book a dry day.',
    tone: 'wet',
  };
}

export function ClientLoginPage({ onNavigate }: ClientLoginPageProps) {
  const { siteContent } = useSiteContent();
  const contact = siteContent.contact;
  const [session, setSession] = useState<ClientSession | null>(() => readStoredClientSession());
  const [emailInput, setEmailInput] = useState<string>(() => {
    const s = readStoredClientSession();
    return s?.mode === 'client' ? s.email : '';
  });
  const [phoneInput, setPhoneInput] = useState<string>(() => {
    const s = readStoredClientSession();
    return s?.mode === 'client' ? s.phone : '';
  });

  // Owner bypass controls
  const [showOwnerBypassForm, setShowOwnerBypassForm] = useState<boolean>(false);
  const [ownerPasswordInput, setOwnerPasswordInput] = useState<string>('');
  const [ownerBypassLoading, setOwnerBypassLoading] = useState<boolean>(false);
  const [ownerBypassError, setOwnerBypassError] = useState<string>('');
  const [selectedClientKey, setSelectedClientKey] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');

  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [bookings, setBookings] = useState<ClientBooking[]>([]);

  // Live clock for countdown
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Inline card action states (cancel + edit car/notes only — no reschedule)
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCar, setEditCar] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');

  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [portalNotice, setPortalNotice] = useState<string>('');
  const [lastCancelledBooking, setLastCancelledBooking] = useState<ClientBooking | null>(null);
  const [portalError, setPortalError] = useState<string>('');

  // Prep checklist state persisted per active booking or general
  const [checkedPrep, setCheckedPrep] = useState<Record<string, boolean>>({});

  // Client reviews management state
  const [reviews, setReviews] = useState<ClientReviewItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(false);
  const [reviewsError, setReviewsError] = useState<string>('');
  const [reviewsNotice, setReviewsNotice] = useState<string>('');
  const [reviewsPanelMode, setReviewsPanelMode] = useState<'closed' | 'edit' | 'delete'>('closed');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editReviewRating, setEditReviewRating] = useState<number>(5);
  const [editReviewService, setEditReviewService] = useState<string>('');
  const [editReviewComment, setEditReviewComment] = useState<string>('');
  const [editReviewAllowComments, setEditReviewAllowComments] = useState<boolean>(true);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [confirmDeleteAllReviews, setConfirmDeleteAllReviews] = useState<boolean>(false);
  const [busyReviewId, setBusyReviewId] = useState<string | null>(null);
  const reviewsSectionRef = useRef<HTMLElement | null>(null);

  // Urpeth 14-day weather forecast
  const [forecast, setForecast] = useState<DailyWeatherItem[]>([]);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);

  // Client portal browser-only design & layout customiser
  const [portalPrefs, setPortalPrefs] = useState<ClientPortalPreferences>(() =>
    loadClientPortalPrefs(),
  );
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);

  const handleUpdatePortalPrefs = useCallback((next: ClientPortalPreferences) => {
    setPortalPrefs(next);
    saveClientPortalPrefs(next);
  }, []);

  const handleResetPortalPrefs = useCallback(() => {
    setPortalPrefs(resetClientPortalPrefs());
  }, []);

  const isPortalDark = portalPrefs.surfaceMode === 'dark';
  const forcePortalLight =
    portalPrefs.surfaceMode === 'light' || portalPrefs.surfaceMode === 'frosted';
  const accent = useMemo(() => resolveAccentPalette(portalPrefs), [portalPrefs]);
  const portalFonts = useMemo(
    () => getPortalFontFamilies(portalPrefs.fontPairing),
    [portalPrefs.fontPairing],
  );
  const portalCardClass = useMemo(() => getPortalCardClass(portalPrefs), [portalPrefs]);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const performClientLoginFetch = useCallback(async (email: string, phone: string, silent = false) => {
    if (!silent) {
      setAuthLoading(true);
      setAuthError('');
    }
    try {
      const res = await fetch('/api/client/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), phone: phone.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not find a booking matching those details.');
      }
      const clientName =
        typeof json.clientName === 'string' && json.clientName.trim()
          ? json.clientName.trim()
          : Array.isArray(json.bookings) && typeof json.bookings[0]?.name === 'string'
            ? json.bookings[0].name.trim()
            : undefined;
      const nextSession: ClientSession = {
        mode: 'client',
        email: email.trim(),
        phone: phone.trim(),
        name: clientName,
      };
      setSession(nextSession);
      setBookings(Array.isArray(json.bookings) ? json.bookings : []);
      try {
        sessionStorage.setItem(CLIENT_SESSION_KEY, JSON.stringify(nextSession));
      } catch {
        // Ignore storage errors
      }
      notifyClientSessionChanged();
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      if (!silent) {
        setAuthError(msg);
      } else {
        setSession(null);
        try {
          sessionStorage.removeItem(CLIENT_SESSION_KEY);
        } catch {
          // Ignore
        }
      }
      return false;
    } finally {
      if (!silent) setAuthLoading(false);
    }
  }, []);

  const performOwnerBypassFetch = useCallback(async (ownerCredential: string, silent = false) => {
    if (!silent) {
      setOwnerBypassLoading(true);
      setOwnerBypassError('');
    }
    try {
      const res = await fetch('/api/client/owner-bypass', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerCredential}`,
        },
        body: JSON.stringify({ ownerPassword: ownerCredential }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not unlock owner bypass.');
      }
      const token =
        typeof json.ownerToken === 'string' && json.ownerToken
          ? json.ownerToken
          : ownerCredential;
      setOwnerToken(token);
      const nextSession: ClientSession = {
        mode: 'owner',
        ownerPassword: token,
      };
      setSession(nextSession);
      setBookings(Array.isArray(json.bookings) ? json.bookings : []);
      setShowOwnerBypassForm(false);
      setOwnerPasswordInput('');
      try {
        sessionStorage.removeItem(CLIENT_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }
      notifyClientSessionChanged();
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not verify owner password.';
      setOwnerToken(null);
      if (!silent) {
        setOwnerBypassError(msg);
      } else {
        setSession(null);
        try {
          sessionStorage.removeItem(CLIENT_SESSION_KEY);
        } catch {
          // Ignore
        }
      }
      return false;
    } finally {
      if (!silent) setOwnerBypassLoading(false);
    }
  }, []);

  // Auto-restore stored session on mount
  useEffect(() => {
    const existing = readStoredClientSession();
    if (!existing) return;
    setAuthLoading(true);
    if (existing.mode === 'owner') {
      void performOwnerBypassFetch(existing.ownerPassword, true).finally(() => {
        setAuthLoading(false);
      });
    } else {
      void performClientLoginFetch(existing.email, existing.phone, true).finally(() => {
        setAuthLoading(false);
      });
    }
  }, [performClientLoginFetch, performOwnerBypassFetch]);

  // Fetch Urpeth Grange weather once logged in
  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    setWeatherLoading(true);
    const params = new URLSearchParams({
      latitude: '54.8854',
      longitude: '-1.6133',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'Europe/London',
      forecast_days: '14',
    });
    fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data?.daily?.time) return;
        const list: DailyWeatherItem[] = (data.daily.time as string[]).map((date, idx) => ({
          date,
          weatherCode: Number(data.daily.weather_code?.[idx] ?? 0),
          tempMax: Math.round(Number(data.daily.temperature_2m_max?.[idx] ?? 0)),
          tempMin: Math.round(Number(data.daily.temperature_2m_min?.[idx] ?? 0)),
          rainChance: Math.round(Number(data.daily.precipitation_probability_max?.[idx] ?? 0)),
        }));
        setForecast(list);
      })
      .catch(() => {
        // Weather card degrades gracefully
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const clientAccounts = useMemo<ClientAccountGroup[]>(() => {
    const map = new Map<string, ClientAccountGroup>();
    for (const b of bookings) {
      const key = `${b.email.trim().toLowerCase()}__${normalizePhoneKey(b.phone)}`;
      const existing = map.get(key);
      if (existing) {
        existing.totalCount += 1;
        if (b.status === 'confirmed') existing.activeCount += 1;
      } else {
        map.set(key, {
          key,
          name: b.name || b.email,
          email: b.email,
          phone: b.phone,
          activeCount: b.status === 'confirmed' ? 1 : 0,
          totalCount: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [bookings]);

  const clientScopedBookings = useMemo(() => {
    if (session?.mode !== 'owner' || selectedClientKey === 'all') {
      return bookings;
    }
    return bookings.filter(
      (b) => `${b.email.trim().toLowerCase()}__${normalizePhoneKey(b.phone)}` === selectedClientKey,
    );
  }, [bookings, session, selectedClientKey]);

  const visibleBookings = useMemo(() => {
    if (statusFilter === 'all') return clientScopedBookings;
    return clientScopedBookings.filter((b) => b.status === statusFilter);
  }, [clientScopedBookings, statusFilter]);

  const activeClientAccount = useMemo(() => {
    if (session?.mode !== 'owner' || selectedClientKey === 'all') return null;
    return clientAccounts.find((c) => c.key === selectedClientKey) ?? null;
  }, [session, selectedClientKey, clientAccounts]);

  const serviceOptions = useMemo(
    () =>
      siteContent.packages
        .slice()
        .reverse()
        .map((p) => `${p.durationMinutes} Minute Service (£${p.priceGBP})`),
    [siteContent.packages],
  );

  const fetchClientReviews = useCallback(
    async (activeSession: ClientSession, clientAcct?: ClientAccountGroup | null) => {
      setReviewsLoading(true);
      setReviewsError('');
      try {
        const bodyPayload =
          activeSession.mode === 'owner'
            ? {
                ownerPassword: activeSession.ownerPassword,
                ...(clientAcct
                  ? { targetEmail: clientAcct.email, targetPhone: clientAcct.phone }
                  : {}),
              }
            : {
                email: activeSession.email,
                phone: activeSession.phone,
              };
        const res = await fetch('/api/client/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyPayload),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json?.error || 'Could not load reviews.');
        }
        setReviews(Array.isArray(json.reviews) ? json.reviews : []);
      } catch (err) {
        setReviewsError(err instanceof Error ? err.message : 'Could not load reviews.');
      } finally {
        setReviewsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!session) {
      setReviews([]);
      setReviewsPanelMode('closed');
      return;
    }
    void fetchClientReviews(session, activeClientAccount);
  }, [session, activeClientAccount, fetchClientReviews]);

  const nextConfirmedBooking = useMemo(() => {
    const confirmed = visibleBookings.filter((b) => b.status === 'confirmed');
    if (confirmed.length === 0) return null;
    const upcoming = confirmed.find(
      (b) => parseLondonDateTimeMs(b.date, b.startTime) + b.durationMinutes * 60_000 >= nowMs,
    );
    return upcoming ?? confirmed[0];
  }, [visibleBookings, nowMs]);

  const checklistStorageKey = nextConfirmedBooking
    ? `bailey_client_prep_v1_${nextConfirmedBooking.id}`
    : 'bailey_client_prep_v1_general';

  useEffect(() => {
    try {
      const raw = localStorage.getItem(checklistStorageKey);
      setCheckedPrep(raw ? (JSON.parse(raw) as Record<string, boolean>) : {});
    } catch {
      setCheckedPrep({});
    }
  }, [checklistStorageKey]);

  const togglePrepItem = (itemId: string) => {
    setCheckedPrep((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      try {
        localStorage.setItem(checklistStorageKey, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const prepItems =
    siteContent.bookingFlow.prepChecklist.length > 0
      ? siteContent.bookingFlow.prepChecklist
      : PREP_CHECKLIST_ITEMS;

  const prepDoneCount = prepItems.filter((i) => checkedPrep[i.id]).length;

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPortalNotice('');
    setPortalError('');
    await performClientLoginFetch(emailInput, phoneInput, false);
  };

  const handleOwnerBypassSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPortalNotice('');
    setPortalError('');
    setSelectedClientKey('all');
    await performOwnerBypassFetch(ownerPasswordInput, false);
  };

  const handleRefresh = async () => {
    if (!session) return;
    setPortalNotice('');
    setPortalError('');
    setReviewsNotice('');
    setReviewsError('');
    const ok =
      session.mode === 'owner'
        ? await performOwnerBypassFetch(session.ownerPassword, false)
        : await performClientLoginFetch(session.email, session.phone, false);
    void fetchClientReviews(session, activeClientAccount);
    if (ok) {
      setPortalNotice(
        session.mode === 'owner'
          ? 'Refreshed all client accounts and bookings.'
          : 'Your bookings were refreshed.',
      );
    }
  };

  const handleLogout = () => {
    setSession(null);
    setBookings([]);
    setReviews([]);
    setReviewsPanelMode('closed');
    setEditingReviewId(null);
    setDeletingReviewId(null);
    setConfirmDeleteAllReviews(false);
    setReviewsNotice('');
    setReviewsError('');
    setSelectedClientKey('all');
    setCancelConfirmId(null);
    setEditingId(null);
    setPortalNotice('');
    setPortalError('');
    setAuthError('');
    setOwnerBypassError('');
    setOwnerToken(null);
    try {
      sessionStorage.removeItem(CLIENT_SESSION_KEY);
    } catch {
      // Ignore
    }
    notifyClientSessionChanged();
  };

  const handleOpenEditReviewForm = (rev: ClientReviewItem) => {
    setReviewsError('');
    setReviewsNotice('');
    setDeletingReviewId(null);
    setConfirmDeleteAllReviews(false);
    setEditingReviewId(rev.id);
    setEditReviewRating(rev.rating || 5);
    setEditReviewService(rev.service || serviceOptions[0] || '');
    setEditReviewComment(rev.comment);
    setEditReviewAllowComments(rev.allowComments !== false);
  };

  const handleOpenMyReviewsPanel = (mode: 'edit' | 'delete') => {
    setReviewsError('');
    setReviewsNotice('');
    setConfirmDeleteAllReviews(false);
    setReviewsPanelMode(mode);

    if (mode === 'edit') {
      setDeletingReviewId(null);
      if (reviews.length > 0) {
        const target = reviews.find((r) => r.id === editingReviewId) ?? reviews[0];
        handleOpenEditReviewForm(target);
      } else {
        setEditingReviewId(null);
      }
    } else {
      setEditingReviewId(null);
      if (reviews.length === 1) {
        setDeletingReviewId(reviews[0].id);
      } else {
        setDeletingReviewId(null);
      }
    }

    setTimeout(() => {
      reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSaveEditedReview = async (rev: ClientReviewItem) => {
    if (!session) return;
    const trimmedComment = editReviewComment.trim();
    if (trimmedComment.length < 5) {
      setReviewsError('Please write at least 5 characters for your review.');
      return;
    }
    setReviewsError('');
    setReviewsNotice('');
    setBusyReviewId(rev.id);
    try {
      const payload =
        session.mode === 'owner'
          ? {
              reviewId: rev.id,
              ownerPassword: session.ownerPassword,
              rating: editReviewRating,
              service: editReviewService || rev.service,
              comment: trimmedComment,
              allowComments: editReviewAllowComments,
            }
          : {
              reviewId: rev.id,
              email: session.email,
              phone: session.phone,
              rating: editReviewRating,
              service: editReviewService || rev.service,
              comment: trimmedComment,
              allowComments: editReviewAllowComments,
            };
      const res = await fetch('/api/client/reviews/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not update your review.');
      }
      const updated = json.review as ClientReviewItem | undefined;
      if (updated) {
        setReviews((prev) => prev.map((r) => (r.id === rev.id ? updated : r)));
      }
      setEditingReviewId(null);
      setReviewsNotice('Your review was updated live on the Reviews page!');
    } catch (err) {
      setReviewsError(err instanceof Error ? err.message : 'Could not update your review.');
    } finally {
      setBusyReviewId(null);
    }
  };

  const handleDeleteSingleReview = async (rev: ClientReviewItem) => {
    if (!session) return;
    setReviewsError('');
    setReviewsNotice('');
    setBusyReviewId(rev.id);
    try {
      const payload =
        session.mode === 'owner'
          ? { reviewId: rev.id, ownerPassword: session.ownerPassword }
          : { reviewId: rev.id, email: session.email, phone: session.phone };
      const res = await fetch('/api/client/reviews/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not delete your review.');
      }
      setReviews((prev) => prev.filter((r) => r.id !== rev.id));
      setDeletingReviewId(null);
      setEditingReviewId(null);
      setReviewsNotice('Deleted that review from the Reviews page.');
    } catch (err) {
      setReviewsError(err instanceof Error ? err.message : 'Could not delete your review.');
    } finally {
      setBusyReviewId(null);
    }
  };

  const handleDeleteAllMyReviews = async () => {
    if (!session) return;
    setReviewsError('');
    setReviewsNotice('');
    setBusyReviewId('__all__');
    try {
      const payload =
        session.mode === 'owner'
          ? {
              deleteAll: true,
              ownerPassword: session.ownerPassword,
              ...(activeClientAccount
                ? { targetEmail: activeClientAccount.email, targetPhone: activeClientAccount.phone }
                : {}),
            }
          : {
              deleteAll: true,
              email: session.email,
              phone: session.phone,
            };
      const res = await fetch('/api/client/reviews/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not delete your reviews.');
      }
      const deletedIds = Array.isArray(json.deletedIds) ? (json.deletedIds as string[]) : [];
      setReviews((prev) => prev.filter((r) => !deletedIds.includes(r.id)));
      setConfirmDeleteAllReviews(false);
      setDeletingReviewId(null);
      setReviewsNotice(
        deletedIds.length === 1
          ? 'Deleted 1 review from the Reviews page.'
          : `Deleted all ${deletedIds.length} reviews from the Reviews page.`,
      );
    } catch (err) {
      setReviewsError(err instanceof Error ? err.message : 'Could not delete your reviews.');
    } finally {
      setBusyReviewId(null);
    }
  };

  const handleCancelBooking = async (b: ClientBooking) => {
    setPortalNotice('');
    setLastCancelledBooking(null);
    setPortalError('');
    setBusyBookingId(b.id);
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: b.id, token: b.cancelToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not cancel this booking.');
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === b.id ? { ...item, status: 'cancelled' } : item)),
      );
      setCancelConfirmId(null);
      setLastCancelledBooking(b);
      setPortalNotice(
        `Cancelled booking for ${formatFriendlyDate(b.date)} at ${b.startTime}. Slot is now open again.`,
      );
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Could not cancel booking.');
    } finally {
      setBusyBookingId(null);
    }
  };

  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('');
  const [rescheduleSlotsData, setRescheduleSlotsData] = useState<{ schedule: any; bookedSlots: any[] } | null>(null);
  const [rescheduleLoading, setRescheduleLoading] = useState<boolean>(false);

  const handleOpenReschedule = async (b: ClientBooking) => {
    setCancelConfirmId(null);
    setEditingId(null);
    setPortalNotice('');
    setPortalError('');
    setRescheduleId(b.id);
    setRescheduleDate(b.date);
    setRescheduleTime(b.startTime);
    setRescheduleLoading(true);
    try {
      const res = await fetch('/api/availability-snapshot');
      const json = await res.json();
      if (res.ok && json.schedule) {
        setRescheduleSlotsData({ schedule: json.schedule, bookedSlots: json.bookedSlots || [] });
      }
    } catch {
      // ignore
    } finally {
      setRescheduleLoading(false);
    }
  };

  const handleConfirmReschedule = async (b: ClientBooking) => {
    if (!rescheduleDate || !rescheduleTime) {
      setPortalError('Please select both a new date and start time.');
      return;
    }
    setBusyBookingId(b.id);
    setPortalError('');
    setPortalNotice('');
    try {
      const bodyPayload =
        session?.mode === 'owner'
          ? {
              bookingId: b.id,
              ownerPassword: session.ownerPassword,
              newDate: rescheduleDate,
              newStartTime: rescheduleTime,
            }
          : {
              bookingId: b.id,
              email: session?.email,
              phone: session?.phone,
              cancelToken: b.cancelToken,
              newDate: rescheduleDate,
              newStartTime: rescheduleTime,
            };

      const res = await fetch('/api/bookings/reschedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not reschedule appointment.');
      }
      setBookings((prev) =>
        prev.map((item) =>
          item.id === b.id
            ? { ...item, date: rescheduleDate, startTime: rescheduleTime }
            : item,
        ),
      );
      setRescheduleId(null);
      setPortalNotice(`Successfully rescheduled your appointment to ${formatFriendlyDate(rescheduleDate)} at ${rescheduleTime}! Confirmation emails sent.`);
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Could not reschedule appointment.');
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleOpenEditDetails = (b: ClientBooking) => {
    setCancelConfirmId(null);
    setPortalNotice('');
    setPortalError('');
    setEditingId(b.id);
    setEditCar(b.carMakeModel);
    setEditNotes(b.notes);
  };

  const handleSaveDetails = async (b: ClientBooking) => {
    if (!session) return;
    if (editCar.trim().length < 2) {
      setPortalError('Please enter car make & model (at least 2 characters).');
      return;
    }
    setPortalNotice('');
    setPortalError('');
    setBusyBookingId(b.id);
    try {
      const bodyPayload =
        session.mode === 'owner'
          ? {
              id: b.id,
              ownerPassword: session.ownerPassword,
              carMakeModel: editCar.trim(),
              notes: editNotes.trim(),
            }
          : {
              id: b.id,
              email: session.email,
              phone: session.phone,
              carMakeModel: editCar.trim(),
              notes: editNotes.trim(),
            };

      const res = await fetch('/api/client/bookings/update-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not update car details or notes.');
      }
      setBookings((prev) =>
        prev.map((item) =>
          item.id === b.id
            ? {
                ...item,
                carMakeModel: json.carMakeModel ?? editCar.trim(),
                notes: json.notes ?? editNotes.trim(),
              }
            : item,
        ),
      );
      setEditingId(null);
      setPortalNotice('Saved updated car details & driveway notes!');
    } catch (err) {
      setPortalError(err instanceof Error ? err.message : 'Could not save details.');
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleBookAnotherQuick = () => {
    const latest = visibleBookings[0] ?? bookings[0];
    if (latest) {
      try {
        sessionStorage.setItem(
          CLIENT_PREFILL_KEY,
          JSON.stringify({
            name: latest.name,
            email: latest.email,
            phone: latest.phone,
            houseNumber: latest.houseNumber,
            street: latest.street,
            carMakeModel: latest.carMakeModel,
          }),
        );
      } catch {
        // Ignore storage error
      }
    }
    onNavigate('book');
  };

  const primaryClientName =
    session?.mode === 'owner'
      ? activeClientAccount
        ? activeClientAccount.name
        : 'All Client Accounts (Owner Bypass)'
      : clientScopedBookings[0]?.name || 'Neighbour';
  const confirmedCount = clientScopedBookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = clientScopedBookings.filter((b) => b.status === 'cancelled').length;
  const cleanDayWeather = useMemo(() => {
    if (!nextConfirmedBooking || forecast.length === 0) return null;
    return forecast.find((f) => f.date === nextConfirmedBooking.date) ?? null;
  }, [nextConfirmedBooking, forecast]);

  const portalHeadingClass = isPortalDark
    ? 'text-white'
    : forcePortalLight
    ? 'text-slate-900 dark:text-slate-900'
    : 'text-slate-900';

  const portalMutedClass = isPortalDark
    ? 'text-slate-300'
    : forcePortalLight
    ? 'text-slate-600 dark:text-slate-600'
    : 'text-slate-600';

  const portalStrongTextClass = isPortalDark
    ? 'text-slate-100'
    : forcePortalLight
    ? 'text-slate-800 dark:text-slate-800'
    : 'text-slate-800';

  const portalInputClass = isPortalDark
    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400'
    : forcePortalLight
    ? 'bg-white dark:bg-white border-slate-200 dark:border-slate-300 text-slate-900 dark:text-slate-900'
    : 'bg-white border-slate-200 text-slate-900';

  const portalDividerClass = isPortalDark
    ? 'border-slate-700'
    : forcePortalLight
    ? 'border-slate-200 dark:border-slate-200'
    : 'border-slate-200';

  const visibleWidgetIds = portalPrefs.widgetOrder.filter(
    (id) => id === 'bookings' || !portalPrefs.hiddenWidgets.includes(id),
  );

  const renderWidget = (widgetId: PortalWidgetId) => {
    switch (widgetId) {
      case 'summary':
        return (
          <section className={`relative overflow-hidden ${portalCardClass}`}>
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{ backgroundColor: accent.hex }}
            />
            <div className="pt-1 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-wide"
                  style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
                >
                  {session?.mode === 'owner'
                    ? activeClientAccount
                      ? `Viewing Client Account: ${activeClientAccount.name}`
                      : `Owner View: ${primaryClientName}`
                    : `Signed in as ${primaryClientName}`}
                </p>
                <p className={`mt-1 text-xs sm:text-sm font-mono tabular-nums ${portalMutedClass}`}>
                  {session?.mode === 'client'
                    ? `${session.email} · ${session.phone}`
                    : activeClientAccount
                    ? `${activeClientAccount.email} · ${activeClientAccount.phone}`
                    : `${clientAccounts.length} client account(s) loaded`}
                </p>
              </div>

              {nextConfirmedBooking ? (
                <div className="md:text-right">
                  <p
                    className={`text-xs font-bold ${
                      normalizePaymentStatus(nextConfirmedBooking.paymentStatus) === 'paid'
                        ? isPortalDark
                          ? 'text-emerald-300'
                          : 'text-emerald-700'
                        : isPortalDark
                        ? 'text-amber-300'
                        : 'text-amber-800'
                    }`}
                  >
                    {normalizePaymentStatus(nextConfirmedBooking.paymentStatus) === 'paid'
                      ? 'Next Officially Confirmed Clean'
                      : 'Next Provisional Slot (Not Confirmed Until Paid)'}{' '}
                    ·{' '}
                    <span className="font-mono tabular-nums">
                      {formatCountdown(
                        parseLondonDateTimeMs(
                          nextConfirmedBooking.date,
                          nextConfirmedBooking.startTime,
                        ),
                        nowMs,
                      )}
                    </span>
                  </p>
                  <p
                    className={`text-base sm:text-lg font-extrabold tabular-nums ${portalHeadingClass}`}
                    style={{ fontFamily: portalFonts.displayFont }}
                  >
                    {formatFriendlyDate(nextConfirmedBooking.date)} at{' '}
                    {nextConfirmedBooking.startTime} · £{nextConfirmedBooking.priceGBP} ·{' '}
                    {formatPaymentMethodLabel(nextConfirmedBooking.paymentMethod)}
                  </p>
                </div>
              ) : (
                <p className={`text-sm font-bold ${portalMutedClass}`}>
                  No active bookings right now ({visibleBookings.length} past/cancelled)
                </p>
              )}
            </div>

            {/* Client Reviews Action Buttons */}
            <div
              className={`mt-4 pt-4 border-t ${portalDividerClass} flex flex-wrap items-center justify-between gap-3`}
            >
              <p className={`text-xs font-semibold ${portalMutedClass}`}>
                Manage reviews you&apos;ve left for Bailey
                {!reviewsLoading && (
                  <span
                    className="ml-1.5 font-mono font-bold tabular-nums"
                    style={{ color: isPortalDark ? '#e2e8f0' : accent.hex }}
                  >
                    ({reviews.length} found)
                  </span>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenMyReviewsPanel('edit')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    reviewsPanelMode === 'edit'
                      ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                      : isPortalDark
                      ? 'bg-amber-950/70 hover:bg-amber-900/70 border-amber-700 text-amber-100'
                      : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5 shrink-0" />
                  <span>{siteContent.pageHeaders.clientEditReviewsButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenMyReviewsPanel('delete')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    reviewsPanelMode === 'delete'
                      ? 'bg-rose-600 border-rose-700 text-white shadow-xs'
                      : isPortalDark
                      ? 'bg-rose-950/70 hover:bg-rose-900/70 border-rose-700 text-rose-100'
                      : 'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-950'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{siteContent.pageHeaders.clientDeleteReviewsButton}</span>
                </button>
              </div>
            </div>
          </section>
        );

      case 'leaderboard':
        return (
          <TopLoyalClientsLeaderboard
            onNavigate={onNavigate}
            clientEmail={
              session?.mode === 'client'
                ? session.email
                : activeClientAccount?.email
            }
            clientPhone={
              session?.mode === 'client'
                ? session.phone
                : activeClientAccount?.phone
            }
            isDark={isPortalDark}
            forceLight={forcePortalLight}
            accentHex={accent.hex}
            cardClassName={portalCardClass}
            displayFont={portalFonts.displayFont}
          />
        );

      case 'bookings':
        return (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                className={`text-2xl font-extrabold ${portalHeadingClass}`}
                style={{ fontFamily: portalFonts.displayFont }}
              >
                {session?.mode === 'owner' && !activeClientAccount
                  ? `All Client Bookings (${confirmedCount} active · ${cancelledCount} cancelled · ${clientScopedBookings.length} total)`
                  : `Bookings (${confirmedCount} active · ${cancelledCount} cancelled)`}
              </h2>
              <button
                type="button"
                onClick={handleBookAnotherQuick}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer shadow-xs whitespace-nowrap transition-opacity hover:opacity-95"
                style={{ backgroundColor: accent.hex, color: accent.contrastText }}
              >
                <Sparkles className="w-4 h-4" />
                <span>Book Another Clean</span>
              </button>
            </div>

            {clientScopedBookings.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${clientScopedBookings.length})` },
                    { id: 'confirmed', label: `Confirmed (${confirmedCount})` },
                    { id: 'cancelled', label: `Cancelled (${cancelledCount})` },
                  ] as const
                ).map((tab) => {
                  const isActiveTab = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors tabular-nums ${
                        isActiveTab
                          ? tab.id === 'cancelled'
                            ? isPortalDark
                              ? 'bg-rose-950/80 text-rose-100 border-rose-700'
                              : 'bg-rose-100 text-rose-900 border-rose-400'
                            : tab.id === 'confirmed'
                            ? isPortalDark
                              ? 'bg-emerald-950/80 text-emerald-100 border-emerald-700'
                              : 'bg-emerald-100 text-emerald-900 border-emerald-400'
                            : ''
                          : isPortalDark
                          ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                          : forcePortalLight
                          ? 'bg-white dark:bg-white text-slate-700 dark:text-slate-700 border-slate-200 dark:border-slate-300 hover:bg-slate-50'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                      style={
                        isActiveTab && tab.id === 'all'
                          ? { backgroundColor: accent.hex, color: accent.contrastText, borderColor: accent.hex }
                          : undefined
                      }
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {visibleBookings.length === 0 ? (
              <div className={`${portalCardClass} text-center text-sm ${portalMutedClass}`}>
                No bookings found in this view yet.
              </div>
            ) : (
              visibleBookings.map((b) => {
                const isConfirmingCancel = cancelConfirmId === b.id;
                const isEditingDetails = editingId === b.id;
                const isBusy = busyBookingId === b.id;
                const payStatus = normalizePaymentStatus(b.paymentStatus);
                const payRef = b.paymentReference || generatePaymentReference(b.id);
                const payLabel = formatPaymentStatusLabel(payStatus, {
                  waitingConfirmLabel: siteContent.monzoPayment.awaitingConfirmBadge,
                  paidLabel: siteContent.monzoPayment.paidBadge,
                });

                return (
                  <article
                    key={b.id}
                    className={`${portalCardClass} space-y-4 ${
                      b.status === 'cancelled' ? 'opacity-90 border-rose-300/80' : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide tabular-nums">
                          <span
                            className={
                              b.status === 'cancelled'
                                ? isPortalDark
                                  ? 'text-rose-300'
                                  : 'text-rose-700'
                                : payStatus === 'paid'
                                ? isPortalDark
                                  ? 'text-emerald-300'
                                  : 'text-emerald-700'
                                : isPortalDark
                                ? 'text-amber-300'
                                : 'text-amber-800'
                            }
                          >
                            {b.status === 'cancelled'
                              ? 'Cancelled'
                              : payStatus === 'paid'
                              ? 'Officially Confirmed'
                              : 'Not Confirmed Yet (Payment Verification Needed)'}
                          </span>
                          {session?.mode === 'owner' && (
                            <>
                              <span className="text-slate-400">·</span>
                              <span className={isPortalDark ? 'text-violet-300' : 'text-violet-800'}>
                                {b.name}
                              </span>
                            </>
                          )}
                          <span className="text-slate-400">·</span>
                          <span className={portalMutedClass}>{b.service}</span>
                          <span className="text-slate-400">·</span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold normal-case ${
                              payStatus === 'paid'
                                ? isPortalDark
                                  ? 'bg-emerald-950/80 text-emerald-200 border-emerald-700'
                                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : payStatus === 'pending_owner_confirm'
                                ? isPortalDark
                                  ? 'bg-amber-950/80 text-amber-200 border-amber-700'
                                  : 'bg-amber-100 text-amber-950 border-amber-300'
                                : isPortalDark
                                ? 'bg-sky-950/80 text-sky-200 border-sky-700'
                                : 'bg-sky-100 text-blue-900 border-sky-300'
                            }`}
                          >
                            £{b.priceGBP} · {payLabel}
                          </span>
                          <span className={`font-mono text-[11px] ${portalMutedClass}`}>
                            Ref: {payRef}
                          </span>
                        </div>
                        <h3
                          className={`mt-1.5 text-xl font-extrabold flex items-center gap-2 tabular-nums ${portalHeadingClass}`}
                          style={{ fontFamily: portalFonts.displayFont }}
                        >
                          <Calendar
                            className="w-5 h-5 shrink-0"
                            style={{ color: isPortalDark ? '#e2e8f0' : accent.hex }}
                          />
                          <span>
                            {formatFriendlyDate(b.date)} at {b.startTime}
                          </span>
                        </h3>
                      </div>

                      {b.status === 'confirmed' && (
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              isEditingDetails ? setEditingId(null) : handleOpenEditDetails(b)
                            }
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                              isPortalDark
                                ? 'bg-indigo-950/70 hover:bg-indigo-900/70 border-indigo-700 text-indigo-100'
                                : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-800'
                            }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>{isEditingDetails ? 'Close Edit' : 'Edit Car / Notes'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingId(null);
                              setCancelConfirmId(null);
                              setRescheduleId(rescheduleId === b.id ? null : b.id);
                              if (rescheduleId !== b.id) void handleOpenReschedule(b);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                              isPortalDark
                                ? 'bg-sky-950/70 hover:bg-sky-900/70 border-sky-700 text-sky-100'
                                : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-800'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>{rescheduleId === b.id ? 'Close Reschedule' : 'Reschedule'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingId(null);
                              setRescheduleId(null);
                              setCancelConfirmId(isConfirmingCancel ? null : b.id);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                              isPortalDark
                                ? 'bg-rose-950/70 hover:bg-rose-900/70 border-rose-700 text-rose-100'
                                : 'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-900'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel Booking</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Key details */}
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-3 border-t ${portalDividerClass}`}
                    >
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
                        />
                        <span className={`font-semibold ${portalStrongTextClass}`}>
                          {b.houseNumber} {b.street}
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Car
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPortalDark ? 'text-violet-300' : 'text-violet-600'
                          }`}
                        />
                        <span className={`font-semibold ${portalStrongTextClass}`}>
                          {b.carMakeModel}
                        </span>
                      </div>
                      {session?.mode === 'owner' && (
                        <div
                          className={`sm:col-span-2 flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums ${portalMutedClass}`}
                        >
                          <span>Email: {b.email}</span>
                          <span>Phone: {b.phone}</span>
                        </div>
                      )}
                    </div>

                    {b.notes && (
                      <p
                        className={`text-xs sm:text-sm rounded-xl px-3.5 py-2 border ${
                          isPortalDark
                            ? 'bg-amber-950/60 border-amber-700 text-amber-100'
                            : 'bg-amber-50/80 border-amber-200 text-slate-700'
                        }`}
                      >
                        <strong>Notes for Bailey:</strong> {b.notes}
                      </p>
                    )}

                    {b.status === 'confirmed' && payStatus !== 'paid' && (
                      <div
                        role="alert"
                        className={`p-3.5 rounded-2xl border-2 flex items-start gap-2.5 text-xs ${
                          isPortalDark
                            ? 'bg-rose-950/70 border-rose-700 text-rose-100'
                            : 'bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-rose-300 text-rose-950'
                        }`}
                      >
                        <ShieldAlert
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPortalDark ? 'text-rose-300' : 'text-rose-600'
                          }`}
                        />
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

                    {/* Inline In-App Payment Checkout */}
                    {b.status === 'confirmed' && payStatus === 'awaiting_payment' && (
                      <InAppPaymentBox
                        bookingId={b.id}
                        bookingName={b.name}
                        date={b.date}
                        startTime={b.startTime}
                        priceGBP={b.priceGBP}
                        paymentReference={payRef}
                        cancelToken={b.cancelToken}
                        clientEmail={session?.mode === 'client' ? session.email : b.email}
                        clientPhone={session?.mode === 'client' ? session.phone : b.phone}
                        siteContent={siteContent}
                        darkMode={isPortalDark}
                        compact
                        onPaymentUpdated={(result) => {
                          setBookings((prev) =>
                            prev.map((item) =>
                              item.id === b.id
                                ? {
                                    ...item,
                                    paymentStatus: result.paymentStatus,
                                    paymentMethod: result.paymentMethod,
                                  }
                                : item,
                            ),
                          );
                          setPortalError('');
                          setPortalNotice(
                            result.paymentStatus === 'paid'
                              ? 'This booking is Paid & Officially Confirmed!'
                              : `Payment submitted for ${formatFriendlyDate(b.date)} at ${b.startTime}. Remember: your appointment is NOT officially confirmed (and will not go ahead) until Bailey confirms your payment and sends a confirmation email to ${b.email}.`,
                          );
                        }}
                      />
                    )}

                    {b.status === 'confirmed' && payStatus === 'pending_owner_confirm' && (
                      <p
                        className={`text-xs font-semibold rounded-xl px-3.5 py-2 flex items-center gap-2 border ${
                          isPortalDark
                            ? 'bg-amber-950/70 border-amber-700 text-amber-100'
                            : 'bg-amber-50 border-amber-200 text-amber-950'
                        }`}
                      >
                        <Clock
                          className={`w-4 h-4 shrink-0 ${
                            isPortalDark ? 'text-amber-300' : 'text-amber-600'
                          }`}
                        />
                        <span>
                          Payment submitted via {formatPaymentMethodLabel(b.paymentMethod)} (Ref{' '}
                          <span className="font-mono font-bold">{payRef}</span>) — Bailey has been emailed to confirm receipt. As soon as he confirms, your confirmation email will be sent to <span className="font-mono font-bold">{b.email}</span>.
                        </span>
                      </p>
                    )}

                    {/* Inline Reschedule Panel */}
                    {rescheduleId === b.id && (
                      <div className={`p-4 rounded-2xl border space-y-3 ${isPortalDark ? 'bg-sky-950/40 border-sky-800 text-slate-100' : 'bg-sky-50/90 border-sky-200 text-slate-900'}`}>
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-extrabold flex items-center gap-2">
                            <Clock className="w-4 h-4 text-sky-600" />
                            <span>Reschedule Your Appointment</span>
                          </h4>
                          <button
                            type="button"
                            onClick={() => setRescheduleId(null)}
                            className="text-xs font-bold text-slate-500 hover:text-slate-800"
                          >
                            Close
                          </button>
                        </div>
                        {rescheduleLoading ? (
                          <p className="text-xs text-slate-500 py-3">Loading available dates and times...</p>
                        ) : (
                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs font-bold mb-1">Select New Date:</label>
                              <select
                                value={rescheduleDate}
                                onChange={(e) => {
                                  setRescheduleDate(e.target.value);
                                  setRescheduleTime('');
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-sky-300 text-xs font-bold bg-white text-slate-900"
                              >
                                {getUpcomingDates(45).map((d) => (
                                  <option key={d} value={d}>
                                    {formatFriendlyDate(d)}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold mb-1">Select New Start Time:</label>
                              {rescheduleSlotsData ? (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                                  {getCandidateTimeSlotsForDate(
                                    rescheduleDate,
                                    b.durationMinutes || 120,
                                    rescheduleSlotsData.schedule,
                                    rescheduleSlotsData.bookedSlots,
                                    b.id,
                                  ).map((slot) => (
                                    <button
                                      key={slot.time}
                                      type="button"
                                      disabled={!slot.available}
                                      onClick={() => setRescheduleTime(slot.time)}
                                      className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-all ${
                                        rescheduleTime === slot.time
                                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                                          : slot.available
                                          ? 'bg-white text-slate-800 border-sky-200 hover:border-sky-400'
                                          : 'bg-slate-100 text-slate-400 border-slate-200 opacity-60 cursor-not-allowed'
                                      }`}
                                    >
                                      {slot.time}
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-slate-500">Could not load time slots.</p>
                              )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                              <button
                                type="button"
                                onClick={() => setRescheduleId(null)}
                                className="px-3 py-1.5 rounded-xl border text-xs font-bold bg-white text-slate-700"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={isBusy || !rescheduleTime}
                                onClick={() => void handleConfirmReschedule(b)}
                                className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-sky-600 hover:bg-sky-700 text-white shadow-xs disabled:opacity-50"
                              >
                                {isBusy ? 'Rescheduling...' : 'Confirm New Date & Time'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Inline Cancel Confirmation */}
                    {isConfirmingCancel && (
                      <div className="pt-4 border-t border-rose-300/60 space-y-3">
                        <p
                          className={`text-sm font-bold ${
                            isPortalDark ? 'text-rose-200' : 'text-rose-950'
                          }`}
                        >
                          Cancel this {formatFriendlyDate(b.date)} at {b.startTime} clean? The slot will reopen immediately.
                        </p>
                        <div
                          className={`p-3 rounded-xl border flex items-start gap-2 text-xs ${
                            isPortalDark
                              ? 'bg-rose-950/70 border-rose-700 text-rose-100'
                              : 'bg-rose-50 border-rose-200 text-rose-950'
                          }`}
                        >
                          <ShieldAlert
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isPortalDark ? 'text-rose-300' : 'text-rose-600'
                            }`}
                          />
                          <p className="font-semibold leading-relaxed">
                            <strong>Non-refundable notice:</strong> {siteContent.monzoPayment.noRefundWarning}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleCancelBooking(b)}
                            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
                          >
                            {isBusy ? 'Cancelling...' : 'Yes, Cancel This Booking'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setCancelConfirmId(null)}
                            className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
                              isPortalDark
                                ? 'bg-slate-800 border-slate-600 text-slate-200'
                                : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            Keep Booking
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Edit Car & Notes */}
                    {isEditingDetails && (
                      <div className={`pt-4 border-t ${portalDividerClass} space-y-3`}>
                        <div>
                          <label
                            htmlFor={`edit-car-${b.id}`}
                            className={`block text-xs font-bold ${portalStrongTextClass}`}
                          >
                            Car make, model &amp; colour *
                          </label>
                          <input
                            id={`edit-car-${b.id}`}
                            type="text"
                            maxLength={80}
                            value={editCar}
                            onChange={(e) => setEditCar(e.target.value)}
                            className={`mt-1 w-full px-3.5 py-2 rounded-xl border text-sm ${portalInputClass}`}
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor={`edit-notes-${b.id}`}
                              className={`block text-xs font-bold ${portalStrongTextClass}`}
                            >
                              Notes or items to leave inside (Optional)
                            </label>
                            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                              {editNotes.length}/500
                            </span>
                          </div>
                          <textarea
                            id={`edit-notes-${b.id}`}
                            rows={2}
                            maxLength={500}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="e.g. Please keep the phone charger & child seat inside."
                            className={`mt-1 w-full px-3.5 py-2 rounded-xl border text-sm ${portalInputClass}`}
                          />
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSaveDetails(b)}
                            className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
                            style={{ backgroundColor: accent.hex, color: accent.contrastText }}
                          >
                            {isBusy ? 'Saving...' : 'Save Car & Notes'}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setEditingId(null)}
                            className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
                              isPortalDark
                                ? 'bg-slate-800 border-slate-600 text-slate-200'
                                : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        );

      case 'checklist':
        return (
          <section className={`${portalCardClass} space-y-4`}>
            <div className="flex items-center justify-between gap-2">
              <h2
                className={`text-xl font-extrabold flex items-center gap-2 ${portalHeadingClass}`}
                style={{ fontFamily: portalFonts.displayFont }}
              >
                <ClipboardCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                <span>Pre-Clean Prep Checklist</span>
              </h2>
              <span
                className={`font-mono text-xs font-extrabold tabular-nums ${
                  isPortalDark ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                {prepDoneCount}/{prepItems.length} ready
              </span>
            </div>
            <p className={`text-xs ${portalMutedClass}`}>
              Tick these quick steps before your clean so Bailey can start straight away.
            </p>

            <div className="space-y-2">
              {prepItems.map((item) => {
                const checked = Boolean(checkedPrep[item.id]);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? isPortalDark
                          ? 'bg-emerald-950/70 border-emerald-700'
                          : 'bg-emerald-50 border-emerald-300'
                        : isPortalDark
                        ? 'bg-slate-800/70 border-slate-700 hover:border-emerald-600'
                        : 'bg-slate-50/70 border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePrepItem(item.id)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-emerald-600 shrink-0 cursor-pointer"
                    />
                    <span className="text-xs">
                      <span className={`block font-bold ${portalHeadingClass}`}>{item.label}</span>
                      <span className={`block mt-0.5 ${portalMutedClass}`}>{item.detail}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        );

      case 'weather':
        return (
          <section className={`${portalCardClass} space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <h2
                className={`text-xl font-extrabold flex items-center gap-2 ${portalHeadingClass}`}
                style={{ fontFamily: portalFonts.displayFont }}
              >
                <CloudSun className="w-5 h-5 text-amber-500 shrink-0" />
                <span>Urpeth Driveway Weather</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="text-xs font-bold hover:underline cursor-pointer"
                style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
              >
                7-Day View →
              </button>
            </div>

            {weatherLoading ? (
              <p className={`text-xs ${portalMutedClass}`}>Checking Urpeth Grange forecast...</p>
            ) : cleanDayWeather ? (
              (() => {
                const desc = summarizeWeatherCode(cleanDayWeather.weatherCode);
                return (
                  <div className="space-y-2 pt-1">
                    <p
                      className="text-xs font-bold"
                      style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
                    >
                      Forecast for your next clean ({formatFriendlyDate(cleanDayWeather.date)}):
                    </p>
                    <div className="flex items-center gap-3">
                      {desc.tone === 'great' ? (
                        <Sun className="w-7 h-7 text-amber-500 shrink-0" />
                      ) : desc.tone === 'okay' ? (
                        <Cloud className="w-7 h-7 text-slate-400 shrink-0" />
                      ) : (
                        <CloudRain className="w-7 h-7 text-blue-500 shrink-0" />
                      )}
                      <div>
                        <p className={`font-bold text-sm tabular-nums ${portalHeadingClass}`}>
                          {desc.label} · {cleanDayWeather.tempMin}°C to {cleanDayWeather.tempMax}°C · {cleanDayWeather.rainChance}% rain chance
                        </p>
                        <p className={`text-xs mt-0.5 ${portalMutedClass}`}>{desc.tip}</p>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : forecast.length > 0 ? (
              <div className={`space-y-1.5 pt-1 text-xs ${portalMutedClass}`}>
                <p>
                  {nextConfirmedBooking
                    ? 'Your upcoming clean is more than 14 days away — here is today & tomorrow in Urpeth Grange:'
                    : 'Live Urpeth Grange outlook:'}
                </p>
                <div className="space-y-1 tabular-nums">
                  {forecast.slice(0, 2).map((d) => {
                    const desc = summarizeWeatherCode(d.weatherCode);
                    return (
                      <p key={d.date} className={`font-semibold ${portalStrongTextClass}`}>
                        {formatFriendlyDate(d.date)}: {desc.label} · {d.tempMin}°C–{d.tempMax}°C ({d.rainChance}% rain)
                      </p>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className={`text-xs ${portalMutedClass}`}>
                Open the Weather page anytime to see dry slots for Urpeth Grange.
              </p>
            )}
          </section>
        );

      case 'shortcuts':
        return (
          <section className={`${portalCardClass} space-y-4`}>
            <h2
              className={`text-xl font-extrabold ${portalHeadingClass}`}
              style={{ fontFamily: portalFonts.displayFont }}
            >
              Quick Client Shortcuts
            </h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('reviews')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isPortalDark
                    ? 'bg-amber-950/70 hover:bg-amber-900/70 border-amber-700 text-amber-100'
                    : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950'
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Leave a Review</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isPortalDark
                    ? 'bg-sky-950/70 hover:bg-sky-900/70 border-sky-700 text-sky-100'
                    : 'bg-sky-100 hover:bg-sky-200 border-sky-300 text-blue-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Compare £{siteContent.packages[0]?.priceGBP ?? 10} vs £{siteContent.packages[1]?.priceGBP ?? 15}
                </span>
              </button>
              <button
                type="button"
                onClick={handleBookAnotherQuick}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isPortalDark
                    ? 'bg-emerald-950/70 hover:bg-emerald-900/70 border-emerald-700 text-emerald-100'
                    : 'bg-emerald-100 hover:bg-emerald-200 border-emerald-300 text-emerald-950'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Book Another Clean</span>
              </button>
            </div>

            <div className={`pt-3 border-t ${portalDividerClass} text-xs space-y-2 ${portalMutedClass}`}>
              <p className={`font-bold ${portalStrongTextClass}`}>Need to ask Bailey a quick question?</p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                  style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{contact.email}</span>
                </a>
                <a
                  href={contact.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 font-semibold hover:underline ${
                    isPortalDark ? 'text-violet-300' : 'text-violet-700'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Telegram {contact.telegramHandle}</span>
                </a>
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div
      className={`${
        isPortalDark
          ? 'dark text-slate-100'
          : forcePortalLight
          ? 'text-slate-900'
          : 'text-slate-800'
      } min-h-screen py-10 sm:py-14 transition-colors duration-200`}
      style={getPortalCanvasStyle(portalPrefs, accent.hex)}
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <p
              className="text-sm font-bold flex items-center gap-1.5"
              style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
            >
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>
                {session?.mode === 'owner'
                  ? 'Owner Bypass Active — Full Client Account Access'
                  : siteContent.pageHeaders.clientLoginKicker}
              </span>
            </p>
            <h1
              className={`mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight ${portalHeadingClass}`}
              style={{ fontFamily: portalFonts.displayFont }}
            >
              {siteContent.pageHeaders.clientLoginTitleStart}{' '}
              <span style={{ color: accent.hex }}>
                {siteContent.pageHeaders.clientLoginTitleHighlight}
              </span>
            </h1>
            <p className={`mt-2 text-base max-w-2xl ${portalMutedClass}`}>
              {session
                ? 'View bookings, cancel online if needed, update car notes, and get ready for the clean.'
                : siteContent.pageHeaders.clientLoginSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${
                isPortalDark
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                  : forcePortalLight
                  ? 'bg-white dark:bg-white hover:bg-slate-50 border-slate-300 text-slate-800 dark:text-slate-800'
                  : 'bg-white/95 hover:bg-white border-sky-300 text-slate-800'
              }`}
              style={{ borderColor: accent.softBorder }}
            >
              <SlidersHorizontal
                className="w-4 h-4"
                style={{ color: isPortalDark ? '#e2e8f0' : accent.hex }}
              />
              <span>{siteContent.monzoPayment.clientCustomizeButtonLabel || 'Customise Look'}</span>
            </button>

            {session && (
              <>
                <button
                  type="button"
                  disabled={authLoading || ownerBypassLoading}
                  onClick={() => void handleRefresh()}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                    isPortalDark
                      ? 'bg-sky-950/70 hover:bg-sky-900/70 border-sky-700 text-sky-100'
                      : 'bg-sky-100 hover:bg-sky-200 border-sky-300 text-blue-900'
                  }`}
                >
                  <RefreshCw
                    className={`w-4 h-4 ${authLoading || ownerBypassLoading ? 'animate-spin' : ''}`}
                  />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-bold cursor-pointer whitespace-nowrap ${
                    isPortalDark
                      ? 'bg-rose-950/70 hover:bg-rose-900/70 border-rose-700 text-rose-100'
                      : 'bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-900'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </>
            )}
          </div>
        </motion.div>

        {!session ? (
          <div className="space-y-8">
          {/* Login Card: Email + Phone ONLY + Owner Bypass Button */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className={`max-w-lg mx-auto relative overflow-hidden ${portalCardClass} space-y-6`}
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2"
              style={{ backgroundColor: accent.hex }}
            />

            <div className="pt-1 space-y-1">
              <h2
                className={`text-xl font-extrabold ${portalHeadingClass}`}
                style={{ fontFamily: portalFonts.displayFont }}
              >
                Find Your Booking
              </h2>
              <p className={`text-xs sm:text-sm ${portalMutedClass}`}>
                No password required — just enter the exact email address and UK phone number from your booking form.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="client-login-email"
                  className={`block text-sm font-bold ${portalStrongTextClass}`}
                >
                  Booking email address *
                </label>
                <input
                  id="client-login-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 text-sm focus:outline-none ${portalInputClass}`}
                />
              </div>

              <div>
                <label
                  htmlFor="client-login-phone"
                  className={`block text-sm font-bold ${portalStrongTextClass}`}
                >
                  Booking phone number *
                </label>
                <input
                  id="client-login-phone"
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="07700 900123"
                  className={`mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 text-sm font-mono tabular-nums focus:outline-none ${portalInputClass}`}
                />
                <p className={`mt-1 text-xs ${portalMutedClass}`}>
                  Works whether you type <code className="font-mono">07...</code> or{' '}
                  <code className="font-mono">+44 7...</code> with or without spaces.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-start gap-2 ${
                    isPortalDark
                      ? 'bg-red-950/80 border-red-700 text-red-100'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <motion.button
                type="submit"
                disabled={authLoading}
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-3.5 px-5 rounded-xl disabled:opacity-60 font-bold text-sm cursor-pointer shadow-md flex items-center justify-center gap-2"
                style={{ backgroundColor: accent.hex, color: accent.contrastText }}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{authLoading ? 'Looking Up Your Bookings...' : siteContent.pageHeaders.clientLoginButton}</span>
              </motion.button>
            </form>

            {/* Owner Bypass Button */}
            <div className={`pt-4 border-t ${portalDividerClass} space-y-3`}>
              <button
                type="button"
                onClick={() => {
                  setShowOwnerBypassForm((prev) => !prev);
                  setOwnerBypassError('');
                }}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                  isPortalDark
                    ? 'bg-violet-950/70 hover:bg-violet-900/70 border-violet-700 text-violet-100'
                    : 'bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-900'
                }`}
              >
                <Lock className={`w-4 h-4 shrink-0 ${isPortalDark ? 'text-violet-300' : 'text-violet-700'}`} />
                <span>
                  {showOwnerBypassForm
                    ? 'Hide Owner Bypass'
                    : 'Owner Bypass — Access Every Client Account'}
                </span>
              </button>

              {showOwnerBypassForm && (
                <form
                  onSubmit={handleOwnerBypassSubmit}
                  className={`p-4 rounded-2xl border space-y-3 ${
                    isPortalDark
                      ? 'bg-violet-950/50 border-violet-700'
                      : 'bg-violet-50/70 border-violet-200'
                  }`}
                >
                  <p className={`text-xs font-semibold ${isPortalDark ? 'text-violet-100' : 'text-violet-950'}`}>
                    Enter Bailey&apos;s Owner Password to bypass email &amp; phone login and switch into any client&apos;s account.
                  </p>
                  <div>
                    <label
                      htmlFor="owner-bypass-password"
                      className={`block text-xs font-bold ${portalStrongTextClass}`}
                    >
                      Owner Password *
                    </label>
                    <input
                      id="owner-bypass-password"
                      type="password"
                      required
                      value={ownerPasswordInput}
                      onChange={(e) => setOwnerPasswordInput(e.target.value)}
                      placeholder="Enter owner password"
                      className={`mt-1 w-full px-3.5 py-2 rounded-xl border text-sm ${portalInputClass}`}
                    />
                  </div>

                  {ownerBypassError && (
                    <p
                      role="alert"
                      className={`p-2.5 rounded-xl border text-xs font-bold ${
                        isPortalDark
                          ? 'bg-red-950/80 border-red-700 text-red-100'
                          : 'bg-red-50 border-red-200 text-red-900'
                      }`}
                    >
                      {ownerBypassError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={ownerBypassLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Users className="w-4 h-4" />
                    <span>
                      {ownerBypassLoading
                        ? 'Loading All Client Accounts...'
                        : 'Unlock Every Client Account'}
                    </span>
                  </button>
                </form>
              )}
            </div>

            <div className={`pt-3 border-t ${portalDividerClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${portalMutedClass}`}>
              <span>Haven&apos;t booked a clean yet?</span>
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="inline-flex items-center gap-1.5 font-bold hover:underline cursor-pointer"
                style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Book a Clean (£{siteContent.packages[0]?.priceGBP ?? 10} or £{siteContent.packages[1]?.priceGBP ?? 15}) →</span>
              </button>
            </div>
          </motion.section>

            {/* Top Loyal Clients Leaderboard on Client Log In */}
            <TopLoyalClientsLeaderboard
              onNavigate={onNavigate}
              isDark={isPortalDark}
              forceLight={forcePortalLight}
              accentHex={accent.hex}
              cardClassName={portalCardClass}
              displayFont={portalFonts.displayFont}
            />
          </div>
        ) : (
          /* Authenticated Portal (Client or Owner Bypass) */
          <div className="space-y-6">
            {/* Owner Bypass Switcher Bar */}
            {session.mode === 'owner' && (
              <section
                className={`rounded-3xl p-5 sm:p-6 border-2 space-y-3 ${
                  isPortalDark
                    ? 'bg-violet-950/60 border-violet-700 text-violet-100'
                    : 'bg-violet-50/90 border-violet-300 shadow-[0_6px_0_0_rgba(139,92,246,0.14)]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p
                      className={`text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 ${
                        isPortalDark ? 'text-violet-200' : 'text-violet-800'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>Owner Bypass · Client Account Switcher</span>
                    </p>
                    <p
                      className={`text-xs mt-0.5 tabular-nums ${
                        isPortalDark ? 'text-violet-100' : 'text-violet-950'
                      }`}
                    >
                      Signed in as Bailey with access to all {clientAccounts.length} client account(s) ({bookings.length} total bookings).
                    </p>
                  </div>

                  <div className="w-full sm:w-80">
                    <label htmlFor="owner-client-select" className="sr-only">
                      Select a client account
                    </label>
                    <select
                      id="owner-client-select"
                      value={selectedClientKey}
                      onChange={(e) => {
                        setSelectedClientKey(e.target.value);
                        setCancelConfirmId(null);
                        setEditingId(null);
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${portalInputClass}`}
                    >
                      <option value="all">
                        All Client Accounts ({clientAccounts.length} clients · {bookings.length} bookings)
                      </option>
                      {clientAccounts.map((acct) => (
                        <option key={acct.key} value={acct.key}>
                          {acct.name} · {acct.phone} ({acct.activeCount} active / {acct.totalCount} total)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>
            )}

            {/* Expandable My Reviews Manager Panel (Edit / Delete My Reviews) */}
            {reviewsPanelMode !== 'closed' && (
              <section
                ref={reviewsSectionRef}
                className={`${portalCardClass} space-y-4`}
              >
                <div className={`flex flex-wrap items-center justify-between gap-3 border-b ${portalDividerClass} pb-3`}>
                  <div>
                    <h2
                      className={`text-xl font-extrabold flex items-center gap-2 ${portalHeadingClass}`}
                      style={{ fontFamily: portalFonts.displayFont }}
                    >
                      <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
                      <span>
                        {siteContent.pageHeaders.clientReviewsSectionTitle} ({reviews.length})
                      </span>
                    </h2>
                    <p className={`text-xs mt-0.5 ${portalMutedClass}`}>
                      {reviewsPanelMode === 'edit'
                        ? 'Update the star rating, package, wording, or comment setting on your reviews.'
                        : 'Remove any review you no longer want shown publicly on the Reviews page.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {reviewsPanelMode === 'delete' &&
                      reviews.length > 1 &&
                      (session.mode !== 'owner' || activeClientAccount !== null) && (
                        !confirmDeleteAllReviews ? (
                          <button
                            type="button"
                            disabled={busyReviewId !== null}
                            onClick={() => setConfirmDeleteAllReviews(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete All My Reviews</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-300 rounded-xl px-2.5 py-1">
                            <span className="text-xs font-bold text-rose-900">
                              Delete all {reviews.length}?
                            </span>
                            <button
                              type="button"
                              disabled={busyReviewId !== null}
                              onClick={() => void handleDeleteAllMyReviews()}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              {busyReviewId === '__all__' ? 'Deleting...' : 'Yes, Delete All'}
                            </button>
                            <button
                              type="button"
                              disabled={busyReviewId !== null}
                              onClick={() => setConfirmDeleteAllReviews(false)}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        )
                      )}

                    <button
                      type="button"
                      onClick={() => {
                        setReviewsPanelMode('closed');
                        setEditingReviewId(null);
                        setDeletingReviewId(null);
                        setConfirmDeleteAllReviews(false);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        isPortalDark
                          ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                          : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                      }`}
                    >
                      Close
                    </button>
                  </div>
                </div>

                {reviewsNotice && (
                  <div
                    role="status"
                    className={`p-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
                      isPortalDark
                        ? 'bg-emerald-950/70 border-emerald-700 text-emerald-100'
                        : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{reviewsNotice}</span>
                  </div>
                )}

                {reviewsError && (
                  <div
                    role="alert"
                    className={`p-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
                      isPortalDark
                        ? 'bg-red-950/70 border-red-700 text-red-100'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{reviewsError}</span>
                  </div>
                )}

                {reviewsLoading ? (
                  <p className={`text-xs sm:text-sm ${portalMutedClass}`}>Loading your reviews...</p>
                ) : reviews.length === 0 ? (
                  <div
                    className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isPortalDark
                        ? 'bg-amber-950/60 border-amber-700'
                        : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <div className="text-xs sm:text-sm">
                      <p className={`font-bold ${portalHeadingClass}`}>
                        No reviews linked to your account yet.
                      </p>
                      <p className={`mt-0.5 text-xs ${portalMutedClass}`}>
                        Leave a review while signed in here and it will automatically appear so you can edit or delete it anytime.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('reviews')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Go to Reviews</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => {
                      const isEditingRev = editingReviewId === rev.id;
                      const isConfirmingDelRev = deletingReviewId === rev.id;
                      const isBusyRev = busyReviewId === rev.id || busyReviewId === '__all__';

                      return (
                        <article
                          key={rev.id}
                          className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                            isPortalDark
                              ? 'bg-slate-800/70 border-slate-700'
                              : 'bg-slate-50/80 border-slate-200'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-4 h-4 ${
                                        i < rev.rating
                                          ? 'fill-amber-400 text-amber-500'
                                          : 'text-slate-400'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className={`text-xs font-bold ${portalHeadingClass}`}>{rev.name}</span>
                                <span className="text-slate-400 text-xs">·</span>
                                <span className={`text-xs ${portalMutedClass}`}>{rev.street}</span>
                                <span className="text-slate-400 text-xs">·</span>
                                <span
                                  className="text-xs font-semibold"
                                  style={{ color: isPortalDark ? '#cbd5e1' : accent.hex }}
                                >
                                  {rev.service}
                                </span>
                              </div>
                              <p className={`text-sm leading-relaxed ${portalStrongTextClass}`}>
                                “{rev.comment}”
                              </p>
                              <p className={`text-[11px] flex items-center gap-1 ${portalMutedClass}`}>
                                {rev.allowComments ? (
                                  <>
                                    <MessageCircle className="w-3 h-3 text-blue-500" />
                                    <span>Public comments enabled</span>
                                  </>
                                ) : (
                                  <>
                                    <MessageSquareOff className="w-3 h-3 text-slate-400" />
                                    <span>Public comments turned off</span>
                                  </>
                                )}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={isBusyRev}
                                onClick={() =>
                                  isEditingRev
                                    ? setEditingReviewId(null)
                                    : handleOpenEditReviewForm(rev)
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-bold cursor-pointer disabled:opacity-60"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>{isEditingRev ? 'Close Edit' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusyRev}
                                onClick={() => {
                                  setEditingReviewId(null);
                                  setDeletingReviewId(isConfirmingDelRev ? null : rev.id);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-900 text-xs font-bold cursor-pointer disabled:opacity-60"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>

                          {isConfirmingDelRev && (
                            <div className="pt-3 border-t border-rose-300/60 flex flex-wrap items-center justify-between gap-3">
                              <p
                                className={`text-xs sm:text-sm font-bold ${
                                  isPortalDark ? 'text-rose-200' : 'text-rose-950'
                                }`}
                              >
                                Permanently delete this review from the public Reviews page?
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusyRev}
                                  onClick={() => void handleDeleteSingleReview(rev)}
                                  className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                                >
                                  {busyReviewId === rev.id ? 'Deleting...' : 'Yes, Delete Review'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusyRev}
                                  onClick={() => setDeletingReviewId(null)}
                                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                                >
                                  Keep Review
                                </button>
                              </div>
                            </div>
                          )}

                          {isEditingRev && (
                            <div
                              className={`pt-3 border-t ${portalDividerClass} space-y-3 p-4 rounded-2xl border ${
                                isPortalDark
                                  ? 'bg-slate-900 border-slate-700'
                                  : 'bg-white border-amber-100'
                              }`}
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <span className={`block text-xs font-bold ${portalStrongTextClass}`}>
                                    Star rating
                                  </span>
                                  <div className="mt-1.5 flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((starVal) => (
                                      <button
                                        key={starVal}
                                        type="button"
                                        aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
                                        onClick={() => setEditReviewRating(starVal)}
                                        className="p-1 rounded-lg hover:bg-amber-100 cursor-pointer"
                                      >
                                        <Star
                                          className={`w-6 h-6 ${
                                            starVal <= editReviewRating
                                              ? 'fill-amber-400 text-amber-500'
                                              : 'text-slate-400'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                    <span className="ml-1.5 text-xs font-mono font-bold text-slate-500 tabular-nums">
                                      {editReviewRating}/5
                                    </span>
                                  </div>
                                </div>

                                <div>
                                  <label
                                    htmlFor={`edit-review-service-${rev.id}`}
                                    className={`block text-xs font-bold ${portalStrongTextClass}`}
                                  >
                                    Service booked
                                  </label>
                                  <select
                                    id={`edit-review-service-${rev.id}`}
                                    value={
                                      serviceOptions.includes(editReviewService)
                                        ? editReviewService
                                        : serviceOptions[0] || editReviewService
                                    }
                                    onChange={(e) => setEditReviewService(e.target.value)}
                                    className={`mt-1.5 w-full px-3 py-2 rounded-xl border text-xs sm:text-sm ${portalInputClass}`}
                                  >
                                    {!serviceOptions.includes(editReviewService) && editReviewService && (
                                      <option value={editReviewService}>{editReviewService}</option>
                                    )}
                                    {serviceOptions.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center justify-between">
                                  <label
                                    htmlFor={`edit-review-comment-${rev.id}`}
                                    className={`block text-xs font-bold ${portalStrongTextClass}`}
                                  >
                                    Your review *
                                  </label>
                                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                                    {editReviewComment.length}/500
                                  </span>
                                </div>
                                <textarea
                                  id={`edit-review-comment-${rev.id}`}
                                  rows={3}
                                  minLength={5}
                                  maxLength={500}
                                  value={editReviewComment}
                                  onChange={(e) => setEditReviewComment(e.target.value)}
                                  className={`mt-1 w-full px-3.5 py-2 rounded-xl border text-sm ${portalInputClass}`}
                                />
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <label className={`inline-flex items-center gap-2 text-xs font-bold cursor-pointer ${portalStrongTextClass}`}>
                                  <input
                                    type="checkbox"
                                    checked={editReviewAllowComments}
                                    onChange={(e) => setEditReviewAllowComments(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 cursor-pointer"
                                  />
                                  <span>Allow public visitors to comment on this review</span>
                                </label>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusyRev}
                                    onClick={() => void handleSaveEditedReview(rev)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
                                    style={{ backgroundColor: accent.hex, color: accent.contrastText }}
                                  >
                                    {busyReviewId === rev.id ? 'Saving...' : 'Save Review Changes'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusyRev}
                                    onClick={() => setEditingReviewId(null)}
                                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {portalNotice && (
              <div
                role="status"
                className={`p-4 rounded-2xl border-2 text-sm font-bold space-y-3 ${
                  isPortalDark
                    ? 'bg-emerald-950/75 border-emerald-700 text-emerald-100'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{portalNotice}</span>
                </div>
                {lastCancelledBooking && (
                  <NotifyOwnerActions
                    variant="inline"
                    title=""
                    subtitle=""
                    emailHref={buildNotifyEmailHref(
                      contact.email,
                      `Cancelled Booking: ${lastCancelledBooking.date} at ${lastCancelledBooking.startTime}`,
                      buildCancelMessageText({
                        name: lastCancelledBooking.name,
                        date: lastCancelledBooking.date,
                        startTime: lastCancelledBooking.startTime,
                        houseNumber: lastCancelledBooking.houseNumber,
                        streetName: lastCancelledBooking.street,
                        carMakeModel: lastCancelledBooking.carMakeModel,
                      }),
                    )}
                    telegramUrl={contact.telegramUrl}
                    telegramHandle={contact.telegramHandle}
                    messageText={buildCancelMessageText({
                      name: lastCancelledBooking.name,
                      date: lastCancelledBooking.date,
                      startTime: lastCancelledBooking.startTime,
                      houseNumber: lastCancelledBooking.houseNumber,
                      streetName: lastCancelledBooking.street,
                      carMakeModel: lastCancelledBooking.carMakeModel,
                    })}
                  />
                )}
              </div>
            )}

            {portalError && (
              <div
                role="alert"
                className={`p-4 rounded-2xl border-2 text-sm font-bold flex items-start gap-2.5 ${
                  isPortalDark
                    ? 'bg-red-950/80 border-red-700 text-red-100'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <span>{portalError}</span>
              </div>
            )}

            {/* Dynamic Widget Stack or 2-Column Bento Grid */}
            {portalPrefs.layoutColumns === 'single' ? (
              <div className="space-y-6">
                {visibleWidgetIds.map((widgetId) => (
                  <div key={widgetId}>{renderWidget(widgetId)}</div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                {visibleWidgetIds.map((widgetId) => {
                  const fullSpan =
                    widgetId === 'summary' ||
                    widgetId === 'bookings' ||
                    widgetId === 'leaderboard';
                  return (
                    <div key={widgetId} className={fullSpan ? 'lg:col-span-2' : ''}>
                      {renderWidget(widgetId)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <ClientPortalCustomizerDrawer
        isOpen={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        prefs={portalPrefs}
        onUpdate={handleUpdatePortalPrefs}
        onReset={handleResetPortalPrefs}
        isSignedIn={Boolean(session)}
      />
    </div>
  );
}
