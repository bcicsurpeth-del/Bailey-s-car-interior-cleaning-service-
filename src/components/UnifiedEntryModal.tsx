import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Eye,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Music,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import type { PopupsAndFooterContent } from '../utils/siteContent';
import {
  clearClientSession,
  markEntryGateDone,
  readStoredClientSession,
  saveOwnerBypassFromEntry,
  saveVerifiedClientSession,
} from '../utils/clientSession';
import { OWNER_SESSION_KEY } from '../utils/smsNotify';

export type EntryFocusSection = 'account' | 'motion' | 'volume';
type AccountTabMode = 'existing' | 'client' | 'guest' | 'owner';

export interface UnifiedEntryResult {
  kind: 'client' | 'new' | 'owner' | 'preferences';
  name?: string;
  motion: 'full' | 'reduced';
  volume: 'on' | 'off';
}

interface UnifiedEntryModalProps {
  osPrefersReduced: boolean;
  motionMode: 'pending' | 'full' | 'reduced';
  musicPlaying: boolean;
  showTechNotice: boolean;
  onDismissTechNotice: () => void;
  onChangeMotion: (mode: 'full' | 'reduced') => void;
  onChangeVolume: (choice: 'on' | 'off') => void;
  onComplete: (result: UnifiedEntryResult) => void;
  canDismiss?: boolean;
  onDismiss?: () => void;
  focusSection?: EntryFocusSection;
  overridePopups?: PopupsAndFooterContent;
  isPreview?: boolean;
}

export function UnifiedEntryModal({
  osPrefersReduced,
  motionMode,
  musicPlaying,
  showTechNotice,
  onDismissTechNotice,
  onChangeMotion,
  onChangeVolume,
  onComplete,
  canDismiss = false,
  onDismiss,
  focusSection = 'account',
  overridePopups,
  isPreview = false,
}: UnifiedEntryModalProps) {
  const { siteContent } = useSiteContent();
  const p = overridePopups ?? siteContent.popups;

  const existingClient = readStoredClientSession();
  const isOwnerAlreadyUnlocked =
    typeof window !== 'undefined' &&
    (() => {
      try {
        return sessionStorage.getItem(OWNER_SESSION_KEY) === 'true';
      } catch {
        return false;
      }
    })();

  const hasSavedAccount =
    existingClient?.mode === 'client' || isOwnerAlreadyUnlocked;

  const [selectedMotion, setSelectedMotion] = useState<'full' | 'reduced'>(() =>
    motionMode === 'pending' ? (osPrefersReduced ? 'reduced' : 'full') : motionMode,
  );
  const [selectedVolume, setSelectedVolume] = useState<'on' | 'off'>(() =>
    musicPlaying ? 'on' : 'off',
  );
  const [accountTab, setAccountTab] = useState<AccountTabMode>(() => {
    if (hasSavedAccount) return 'existing';
    if (canDismiss) return 'guest';
    return 'client';
  });

  const [email, setEmail] = useState(
    existingClient?.mode === 'client' ? existingClient.email : '',
  );
  const [phone, setPhone] = useState(
    existingClient?.mode === 'client' ? existingClient.phone : '',
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Owner bypass state
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [ownerError, setOwnerError] = useState('');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const accountSectionRef = useRef<HTMLDivElement | null>(null);
  const motionSectionRef = useRef<HTMLDivElement | null>(null);
  const volumeSectionRef = useRef<HTMLDivElement | null>(null);
  const scrollGateRequired = !canDismiss && p.welcomeScrollRequired;
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(!scrollGateRequired);
  const [enteredVisible, setEnteredVisible] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setEnteredVisible(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const updateScrollReachedBottom = useCallback(() => {
    if (!scrollGateRequired) {
      setHasScrolledToBottom(true);
      return;
    }
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom <= 24) {
      setHasScrolledToBottom(true);
    }
  }, [scrollGateRequired]);

  useEffect(() => {
    updateScrollReachedBottom();
    window.addEventListener('resize', updateScrollReachedBottom);
    return () => window.removeEventListener('resize', updateScrollReachedBottom);
  }, [updateScrollReachedBottom, accountTab, showTechNotice]);

  useEffect(() => {
    setSelectedMotion(
      motionMode === 'pending' ? (osPrefersReduced ? 'reduced' : 'full') : motionMode,
    );
  }, [motionMode, osPrefersReduced]);

  useEffect(() => {
    setSelectedVolume(musicPlaying ? 'on' : 'off');
  }, [musicPlaying]);

  useEffect(() => {
    if (!canDismiss || !onDismiss) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canDismiss, onDismiss]);

  useEffect(() => {
    const target =
      focusSection === 'motion'
        ? motionSectionRef.current
        : focusSection === 'volume'
          ? volumeSectionRef.current
          : accountSectionRef.current;
    if (target && canDismiss) {
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [focusSection, canDismiss]);

  const handlePickMotion = (mode: 'full' | 'reduced') => {
    setSelectedMotion(mode);
    onChangeMotion(mode);
  };

  const handlePickVolume = (choice: 'on' | 'off') => {
    setSelectedVolume(choice);
    onChangeVolume(choice);
  };

  const submitClientLogin = async () => {
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    if (!cleanEmail || !cleanEmail.includes('@') || cleanPhone.length < 7) {
      setErrorMsg('Please enter both the email address and phone number from your booking.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/client/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, phone: cleanPhone }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(
          json?.error ||
            'No bookings matched that email and phone number. Double-check your details or switch to "New Visitor (Guest)".',
        );
      }

      const clientName =
        typeof json.clientName === 'string' && json.clientName.trim()
          ? json.clientName.trim()
          : Array.isArray(json.bookings) && typeof json.bookings[0]?.name === 'string'
            ? json.bookings[0].name.trim()
            : '';

      saveVerifiedClientSession({
        mode: 'client',
        email: cleanEmail,
        phone: cleanPhone,
        name: clientName || undefined,
      });

      onComplete({
        kind: 'client',
        name: clientName || undefined,
        motion: selectedMotion,
        volume: selectedVolume,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not verify your account right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const submitOwnerBypass = async () => {
    if (!ownerPassword) {
      setOwnerError('Please enter the owner password.');
      return;
    }
    setOwnerLoading(true);
    setOwnerError('');
    try {
      const res = await fetch('/api/owner/verify-bypass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Incorrect owner password.');
      }
      const token =
        typeof json?.ownerToken === 'string' && json.ownerToken
          ? json.ownerToken
          : ownerPassword;
      saveOwnerBypassFromEntry(token);
      onComplete({
        kind: 'owner',
        name: 'Bailey (Owner)',
        motion: selectedMotion,
        volume: selectedVolume,
      });
    } catch (err) {
      setOwnerError(
        err instanceof Error ? err.message : 'Incorrect owner password. Please try again.',
      );
    } finally {
      setOwnerLoading(false);
    }
  };

  const handleUnifiedConfirm = () => {
    if (accountTab === 'existing' && hasSavedAccount) {
      markEntryGateDone();
      onComplete({
        kind: existingClient?.mode === 'client' ? 'client' : 'owner',
        name:
          existingClient?.mode === 'client' ? existingClient.name : 'Bailey (Owner)',
        motion: selectedMotion,
        volume: selectedVolume,
      });
      return;
    }

    if (accountTab === 'guest') {
      clearClientSession(true);
      markEntryGateDone();
      onComplete({
        kind: 'new',
        motion: selectedMotion,
        volume: selectedVolume,
      });
      return;
    }

    if (accountTab === 'owner') {
      void submitOwnerBypass();
      return;
    }

    // accountTab === 'client'
    void submitClientLogin();
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isPreview) {
      onDismiss?.();
      return;
    }
    if (scrollGateRequired && !hasScrolledToBottom) {
      const el = scrollContainerRef.current;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }
      return;
    }
    handleUnifiedConfirm();
  };

  const accountSummaryLabel =
    accountTab === 'existing' && hasSavedAccount
      ? existingClient?.mode === 'client'
        ? existingClient.name || existingClient.email
        : 'Owner Access'
      : accountTab === 'guest'
        ? p.welcomeTabGuestLabel
        : accountTab === 'owner'
          ? p.welcomeTabOwnerLabel
          : p.welcomeTabClientLabel;

  const primaryCtaLabel = (() => {
    if (isPreview) return 'Close Owner Preview';
    if (accountTab === 'client') {
      if (loading) return 'Verifying Account...';
      return canDismiss ? 'Sign In, Save Settings & Return →' : p.welcomeCtaClient;
    }
    if (accountTab === 'owner') {
      if (ownerLoading) return 'Checking Password...';
      return canDismiss ? 'Unlock, Save Settings & Return →' : p.welcomeCtaOwner;
    }
    if (accountTab === 'guest') {
      return canDismiss ? 'Save Settings & Continue as Guest →' : p.welcomeCtaGuest;
    }
    return canDismiss ? 'Save All Settings & Return →' : p.welcomeCtaExisting;
  })();

  const stepDisplayNumber = showTechNotice ? 2 : 1;
  const stepAccountNumber = showTechNotice ? 3 : 2;

  return (
    <div
      className={`fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md overflow-y-auto transition-opacity duration-500 ease-out ${
        enteredVisible ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="unified-entry-modal-title"
      onClick={() => {
        if (canDismiss && onDismiss) {
          onDismiss();
        }
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl my-auto bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden relative max-h-[86vh] flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          enteredVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[0.96] translate-y-3'
        }`}
      >
        {canDismiss && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close all-in-one setup popup"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-800/85 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer z-20"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Compact Unified Single-Popup Header + Live Combined Status Strip */}
        <div className="bg-slate-900 text-white px-5 sm:px-6 py-3 shrink-0 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-9">
            <span className="inline-flex items-center gap-1.5 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider">
              <Layers className="w-3 h-3 shrink-0" />
              <span>{p.welcomeBadge}</span>
              {isPreview && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-blue-500/30 border border-blue-400/50 text-blue-100">
                  Owner Preview
                </span>
              )}
            </span>

            {/* Compact Live Merged Overview Strip */}
            <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold">
              {showTechNotice && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-200">
                  <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                  <span>Notice</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-sky-200">
                <Sparkles className="w-2.5 h-2.5 shrink-0" />
                <span>{selectedMotion === 'full' ? 'Full Motion' : 'Calm'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                {selectedVolume === 'on' ? (
                  <Volume2 className="w-2.5 h-2.5 shrink-0" />
                ) : (
                  <VolumeX className="w-2.5 h-2.5 shrink-0" />
                )}
                <span>Music {selectedVolume === 'on' ? 'On' : 'Off'}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 border border-white/20 text-slate-100">
                <Award className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                <span className="truncate max-w-[140px]">{accountSummaryLabel}</span>
              </span>
            </div>
          </div>

          <div className="pr-8">
            <h1
              id="unified-entry-modal-title"
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-white leading-tight"
            >
              {p.motionTitle || `Welcome to ${siteContent.businessFullName}`}
            </h1>
            <p className="mt-0.5 text-xs text-slate-300 leading-snug line-clamp-2">
              {p.motionDesc}
            </p>
          </div>
        </div>

        {/* Continuous Single-Card Scrollable Body (User scrolls down to bottom to enter) */}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollReachedBottom}
          className="flex-1 overflow-y-auto divide-y divide-slate-200"
        >
          {/* Optional Part 1: Integrated Website Notice Strip */}
          {showTechNotice && (
            <div className="bg-amber-50/90 px-5 sm:px-7 py-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                        1 · {p.techNoticeBadge}
                      </span>
                    </div>
                    <h2 className="font-display text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                      {p.techNoticeTitle}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onDismissTechNotice}
                  aria-label="Hide website notice"
                  className="px-2.5 py-1 rounded-lg bg-amber-200/80 hover:bg-amber-200 text-amber-950 text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                >
                  Hide
                </button>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line pl-11">
                {p.techNoticeBody}
              </p>
              <div className="flex flex-wrap items-center gap-2 pl-11 text-[11px] text-slate-700">
                <Mail className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>
                  Need help booking? Email{' '}
                  <strong className="text-slate-900">{siteContent.contact.email}</strong> or{' '}
                  <strong className="text-slate-900">{siteContent.contact.telegramHandle}</strong>.
                </span>
              </div>
            </div>
          )}

          {/* Part 2: Display & Sound Preferences */}
          <div className="px-5 sm:px-7 py-5 space-y-3.5 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                {stepDisplayNumber} · {p.welcomeDisplayTitle}
              </p>
              {p.welcomeDisplayHint && (
                <span className="text-[11px] text-slate-500">
                  {p.welcomeDisplayHint}
                </span>
              )}
            </div>

            {osPrefersReduced && (
              <p className="text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 leading-snug">
                {p.motionDeviceNote}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Motion Toggle Column */}
              <div
                ref={motionSectionRef}
                className={`space-y-2 rounded-2xl p-2 -m-2 transition-colors ${
                  focusSection === 'motion' && canDismiss ? 'bg-blue-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 px-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{p.welcomeAnimationsHeading}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handlePickMotion('full')}
                    aria-pressed={selectedMotion === 'full'}
                    className={`w-full text-left p-2.5 rounded-xl border-2 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      selectedMotion === 'full'
                        ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                          {p.motionFullTitle}
                        </p>
                        {selectedMotion === 'full' && (
                          <Check className="w-4 h-4 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {p.motionFullDesc}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePickMotion('reduced')}
                    aria-pressed={selectedMotion === 'reduced'}
                    className={`w-full text-left p-2.5 rounded-xl border-2 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      selectedMotion === 'reduced'
                        ? 'border-blue-600 bg-blue-50/70 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                          {p.motionReducedTitle}
                        </p>
                        {selectedMotion === 'reduced' && (
                          <Check className="w-4 h-4 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {p.motionReducedDesc}
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Music Toggle Column */}
              <div
                ref={volumeSectionRef}
                className={`space-y-2 rounded-2xl p-2 -m-2 transition-colors ${
                  focusSection === 'volume' && canDismiss ? 'bg-emerald-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 px-1">
                  <Music className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{p.welcomeMusicHeading}</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => handlePickVolume('on')}
                    aria-pressed={selectedVolume === 'on'}
                    className={`w-full text-left p-2.5 rounded-xl border-2 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      selectedVolume === 'on'
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                          {p.volumeOnTitle}
                        </p>
                        {selectedVolume === 'on' && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {p.volumeOnDesc}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePickVolume('off')}
                    aria-pressed={selectedVolume === 'off'}
                    className={`w-full text-left p-2.5 rounded-xl border-2 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      selectedVolume === 'off'
                        ? 'border-slate-700 bg-slate-100 shadow-2xs'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <VolumeX className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                          {p.volumeOffTitle}
                        </p>
                        {selectedVolume === 'off' && (
                          <Check className="w-4 h-4 text-slate-800 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 leading-snug line-clamp-2">
                        {p.volumeOffDesc}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Part 3: Unified Account & Loyalty Section */}
          <div
            ref={accountSectionRef}
            className={`px-5 sm:px-7 py-5 space-y-3.5 transition-colors ${
              focusSection === 'account' && canDismiss ? 'bg-blue-50/20' : 'bg-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                {stepAccountNumber} · {p.welcomeAccountTitle}
              </p>
              {p.welcomeAccountHint && (
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{p.welcomeAccountHint}</span>
                </span>
              )}
            </div>

            {/* Unified Mode Selector Pills */}
            <div
              role="tablist"
              aria-label="Choose how to enter"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200"
            >
              {hasSavedAccount && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={accountTab === 'existing'}
                  onClick={() => {
                    setAccountTab('existing');
                    setErrorMsg('');
                    setOwnerError('');
                  }}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    accountTab === 'existing'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.welcomeTabSavedLabel}</span>
                </button>
              )}

              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'client'}
                onClick={() => {
                  setAccountTab('client');
                  setErrorMsg('');
                  setOwnerError('');
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  accountTab === 'client'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {hasSavedAccount ? p.welcomeTabSwitchClientLabel : p.welcomeTabClientLabel}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'guest'}
                onClick={() => {
                  setAccountTab('guest');
                  setErrorMsg('');
                  setOwnerError('');
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  accountTab === 'guest'
                    ? 'bg-amber-500 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{p.welcomeTabGuestLabel}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'owner'}
                onClick={() => {
                  setAccountTab('owner');
                  setErrorMsg('');
                  setOwnerError('');
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  accountTab === 'owner'
                    ? 'bg-violet-700 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                <span>{p.welcomeTabOwnerLabel}</span>
              </button>
            </div>

            {/* Account Tab Content */}
            <form id="unified-entry-form" onSubmit={handleFormSubmit} className="space-y-3">
              {accountTab === 'existing' && hasSavedAccount && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-extrabold">
                      {existingClient?.mode === 'client'
                        ? `Signed in as ${existingClient.name || existingClient.email}`
                        : 'Signed in via Owner Access'}
                    </p>
                    <p className="text-emerald-800 mt-0.5">
                      {existingClient?.mode === 'client'
                        ? `${existingClient.email} · Your loyalty tier and rewards are ready.`
                        : 'Your owner session is active. Use the button below to apply settings and continue.'}
                    </p>
                  </div>
                </div>
              )}

              {accountTab === 'client' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="entry-client-email"
                        className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                      >
                        Booking Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="entry-client-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. sarah@example.com"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-600 focus:outline-none text-sm text-slate-900 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="entry-client-phone"
                        className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                      >
                        Booking Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="entry-client-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. 07700 900123"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-blue-600 focus:outline-none text-sm text-slate-900 bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </div>
              )}

              {accountTab === 'guest' && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-3">
                  <UserPlus className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold">{p.welcomeGuestTitle}</p>
                    <p className="text-amber-900/90 mt-0.5 leading-relaxed">
                      {p.welcomeGuestBody}
                    </p>
                  </div>
                </div>
              )}

              {accountTab === 'owner' && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="entry-owner-password"
                      className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                    >
                      Owner Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="entry-owner-password"
                        type="password"
                        required
                        value={ownerPassword}
                        onChange={(e) => setOwnerPassword(e.target.value)}
                        placeholder="Enter owner password"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-violet-600 focus:outline-none text-sm text-slate-900 bg-white"
                      />
                    </div>
                  </div>

                  {ownerError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{ownerError}</span>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
          {/* Single Unified Primary Action Footer (inside scroll container at the bottom) */}
          <div className="bg-slate-50 px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-600 leading-snug">
              <span className="font-bold text-slate-900">{p.welcomeReadyPrefix}</span>{' '}
              <span>{selectedMotion === 'full' ? 'Full Motion' : 'Calm Mode'}</span>
              {' · '}
              <span>{selectedVolume === 'on' ? 'Music On' : 'Music Off'}</span>
              {' · '}
              <span>{accountSummaryLabel}</span>
              {showTechNotice && ' · Notice Read'}
            </div>

            <button
              type="submit"
              form="unified-entry-form"
              disabled={
                (scrollGateRequired && !hasScrolledToBottom) ||
                (accountTab === 'client' && loading) ||
                (accountTab === 'owner' && ownerLoading)
              }
              className={`w-full sm:w-auto px-6 py-3 rounded-xl font-display text-sm font-extrabold text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                accountTab === 'owner'
                  ? 'bg-violet-700 hover:bg-violet-800'
                  : accountTab === 'guest'
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : accountTab === 'existing'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {primaryCtaLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
