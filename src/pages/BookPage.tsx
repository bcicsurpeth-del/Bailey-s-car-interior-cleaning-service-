import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Download,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  PartyPopper,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from '@firebase/firestore';
import { useSiteContent } from '../context/SiteContentContext';
import { LoyaltyCardWidget } from '../components/LoyaltyCardWidget';
import { getTierInfo, LoyaltyTierInfo } from '../utils/loyalty';
import {
  CLIENT_SESSION_CHANGED_EVENT,
  normalizePhoneForMatch,
  readStoredClientSession,
  VerifiedClientSession,
} from '../utils/clientSession';
import {
  db,
  handleFirestoreError,
  isFirestoreNetworkUnavailable,
  OperationType,
} from '../firebase';
import { ConfettiExplosion } from '../components/ConfettiExplosion';
import {
  AvailabilitySchedule,
  BookedSlotRecord,
  DEFAULT_AVAILABILITY,
  formatFriendlyDate,
  formatShortChipDate,
  getCandidateTimeSlotsForDate,
  getUpcomingDates,
  isDateOpenInSchedule,
  normalizeAvailabilitySchedule,
} from '../utils/bookingSchedule';
import {
  buildBookingMessageText,
  buildNotifyEmailHref,
  dispatchBookingEventPush,
} from '../utils/smsNotify';
import { NotifyOwnerActions } from '../components/NotifyOwnerActions';
import {
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
  generatePaymentReference,
  type PaymentStatus,
} from '../utils/monzo';
import { InAppPaymentBox } from '../components/InAppPaymentBox';
import { MonzoPayModal } from '../components/MonzoPayModal';

interface ConfirmedBookingSummary {
  id: string;
  cancelToken: string;
  name: string;
  email: string;
  phone: string;
  houseNumber: string;
  streetName: string;
  carMakeModel: string;
  serviceLabel: string;
  priceGBP: number;
  durationMinutes: number;
  date: string;
  startTime: string;
  notes: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentReference: string;
}

function generateBookingId(): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `bk-${Date.now()}-${rand}`;
}

function generateCancelToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replaceAll('-', '');
  }
  return `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`.slice(
    0,
    28,
  );
}

export function BookPage() {
  const { siteContent } = useSiteContent();
  const streets = siteContent.streets;
  const packages = siteContent.packages;
  const houseRules = siteContent.houseRules;
  const contact = siteContent.contact;

  // Step 1: Checks
  const [selectedStreetId, setSelectedStreetId] = useState<string>('');
  const [agreedRules, setAgreedRules] = useState<Record<string, boolean>>({});
  const [agreedCash, setAgreedCash] = useState<boolean>(false);

  // Live Firestore schedule & booked slots
  const [schedule, setSchedule] = useState<AvailabilitySchedule>(DEFAULT_AVAILABILITY);
  const [bookedSlots, setBookedSlots] = useState<BookedSlotRecord[]>([]);
  const [slotsLoading, setSlotsLoading] = useState<boolean>(true);

  // Step 2: Package, Date & Time
  const [selectedPkgId, setSelectedPkgId] = useState<'120' | '180'>('180');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  // Step 3: Customer questions
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [houseNumber, setHouseNumber] = useState<string>('');
  const [carMakeModel, setCarMakeModel] = useState<string>('');
  const [seatsConfirmed, setSeatsConfirmed] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');

  // Submission & in-app payment step state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>('');
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBookingSummary | null>(null);
  const [showMonzoPayModal, setShowMonzoPayModal] = useState<boolean>(false);
  const [paymentStepDone, setPaymentStepDone] = useState<boolean>(false);
  const [markingPaidOnPass, setMarkingPaidOnPass] = useState<boolean>(false);
  const [passPaymentError, setPassPaymentError] = useState<string>('');
  const [copiedRef, setCopiedRef] = useState<boolean>(false);
  const [screenshotConfirmed, setScreenshotConfirmed] = useState<boolean>(false);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [loyaltyTierInfo, setLoyaltyTierInfo] = useState<LoyaltyTierInfo>(() => getTierInfo(0));
  const [verifiedClient, setVerifiedClient] = useState<VerifiedClientSession | null>(() => {
    const s = readStoredClientSession();
    return s?.mode === 'client' ? s : null;
  });

  useEffect(() => {
    const syncClientSession = () => {
      const s = readStoredClientSession();
      setVerifiedClient(s?.mode === 'client' ? s : null);
    };
    window.addEventListener(CLIENT_SESSION_CHANGED_EVENT, syncClientSession);
    return () => {
      window.removeEventListener(CLIENT_SESSION_CHANGED_EVENT, syncClientSession);
    };
  }, []);

  // Auto-prefill from verified client session when fields are blank
  useEffect(() => {
    if (!verifiedClient) return;
    setCustomerEmail((prev) => (prev.trim() ? prev : verifiedClient.email));
    setCustomerPhone((prev) => (prev.trim() ? prev : verifiedClient.phone));
    if (verifiedClient.name) {
      setCustomerName((prev) => (prev.trim() ? prev : verifiedClient.name || ''));
    }
  }, [verifiedClient]);

  const loyaltyMatchesBookingForm = useMemo(() => {
    if (loyaltyTierInfo.isOwnerPreview || !verifiedClient) return false;
    const emailMatches =
      customerEmail.trim().toLowerCase() === verifiedClient.email.trim().toLowerCase();
    const phoneMatches =
      normalizePhoneForMatch(customerPhone) !== '' &&
      normalizePhoneForMatch(customerPhone) === normalizePhoneForMatch(verifiedClient.phone);
    return emailMatches && phoneMatches;
  }, [loyaltyTierInfo.isOwnerPreview, verifiedClient, customerEmail, customerPhone]);

  // Warn before closing/reloading if they haven't confirmed taking their booking screenshot
  useEffect(() => {
    if (!confirmedBooking || screenshotConfirmed) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [confirmedBooking, screenshotConfirmed]);

  // Optional one-click prefill when returning from Client Portal "Book Another Clean"
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('bailey_client_prefill_v1');
      if (!raw) return;
      sessionStorage.removeItem('bailey_client_prefill_v1');
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (typeof parsed.name === 'string') setCustomerName(parsed.name);
      if (typeof parsed.email === 'string') setCustomerEmail(parsed.email);
      if (typeof parsed.phone === 'string') setCustomerPhone(parsed.phone);
      if (typeof parsed.houseNumber === 'string') setHouseNumber(parsed.houseNumber);
      if (typeof parsed.carMakeModel === 'string') setCarMakeModel(parsed.carMakeModel);
      if (typeof parsed.street === 'string') {
        const foundStreet = streets.find(
          (s) => s.name.toLowerCase() === String(parsed.street).toLowerCase(),
        );
        if (foundStreet) setSelectedStreetId(foundStreet.id);
      }
    } catch {
      // Ignore storage errors
    }
  }, [streets]);

  // Load Bailey's availability schedule & confirmed booked slots once on mount
  useEffect(() => {
    let cancelled = false;
    setSlotsLoading(true);

    const scheduleRef = doc(db, 'availability', 'schedule');
    const slotsQ = query(
      collection(db, 'bookedSlots'),
      where('status', '==', 'confirmed'),
      limit(60),
    );

    void Promise.all([getDoc(scheduleRef), getDocs(slotsQ)])
      .then(([schedSnap, slotsSnap]) => {
        if (cancelled) return;
        if (schedSnap.exists()) {
          setSchedule(
            normalizeAvailabilitySchedule(schedSnap.data() as Record<string, unknown>),
          );
        }
        const list: BookedSlotRecord[] = slotsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            bookingId: typeof data.bookingId === 'string' ? data.bookingId : d.id,
            date: typeof data.date === 'string' ? data.date : '',
            startTime: typeof data.startTime === 'string' ? data.startTime : '',
            durationMinutes:
              typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
            status: 'confirmed',
          };
        });
        setBookedSlots(list);
        setSlotsLoading(false);
      })
      .catch(async (error) => {
        if (cancelled) return;
        if (isFirestoreNetworkUnavailable(error)) {
          try {
            const res = await fetch('/api/availability-snapshot');
            if (res.ok) {
              const json = (await res.json()) as {
                schedule?: Record<string, unknown>;
                bookedSlots?: BookedSlotRecord[];
              };
              if (!cancelled) {
                if (json.schedule) {
                  setSchedule(normalizeAvailabilitySchedule(json.schedule));
                }
                if (Array.isArray(json.bookedSlots)) {
                  setBookedSlots(json.bookedSlots);
                }
              }
            }
          } catch {
            // Keep default availability schedule cleanly
          } finally {
            if (!cancelled) setSlotsLoading(false);
          }
          return;
        }
        setSlotsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'bookedSlots');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isOtherStreet = selectedStreetId === 'other';
  const matchedStreet = streets.find((s) => s.id === selectedStreetId);
  const streetVerified = Boolean(matchedStreet);
  const allRulesAgreed = houseRules.every((r) => !!agreedRules[r.number]);
  const checksComplete = streetVerified && allRulesAgreed && agreedCash;

  const selectedPkg =
    packages.find((p) => p.id === selectedPkgId) ?? packages[1] ?? packages[0];
  const durationMinutes = selectedPkg.durationMinutes;

  const upcomingDates = useMemo(() => getUpcomingDates(42), []);

  const openDatesSet = useMemo(() => {
    const set = new Set<string>();
    upcomingDates.forEach((d) => {
      if (isDateOpenInSchedule(d, schedule)) {
        const slots = getCandidateTimeSlotsForDate(
          d,
          durationMinutes,
          schedule,
          bookedSlots,
        );
        if (
          slots.some((s) => s.available) ||
          (schedule.dateOverrides?.[d] && slots.length > 0)
        ) {
          set.add(d);
        }
      }
    });
    return set;
  }, [upcomingDates, schedule, durationMinutes, bookedSlots]);

  // Auto-select first open date if none selected or if selected date becomes unavailable
  useEffect(() => {
    if (!selectedDate || !openDatesSet.has(selectedDate)) {
      const firstOpen = upcomingDates.find((d) => openDatesSet.has(d)) ?? '';
      setSelectedDate(firstOpen);
      setSelectedTime('');
    }
  }, [openDatesSet, selectedDate, upcomingDates]);

  const timeSlotsForDay = useMemo(() => {
    if (!selectedDate) return [];
    return getCandidateTimeSlotsForDate(
      selectedDate,
      durationMinutes,
      schedule,
      bookedSlots,
    );
  }, [selectedDate, durationMinutes, schedule, bookedSlots]);

  useEffect(() => {
    if (selectedTime) {
      const stillOpen = timeSlotsForDay.some(
        (s) => s.time === selectedTime && s.available,
      );
      if (!stillOpen) setSelectedTime('');
    }
  }, [timeSlotsForDay, selectedTime]);

  const completedSteps =
    (streetVerified ? 1 : 0) +
    (allRulesAgreed ? 1 : 0) +
    (agreedCash ? 1 : 0) +
    (selectedDate && selectedTime ? 1 : 0);
  const progressPercent = Math.round((completedSteps / 4) * 100);

  const progressMessage =
    completedSteps < 3
      ? 'Complete the 3 quick driveway checks below to unlock the calendar!'
      : !selectedDate || !selectedTime
      ? 'Great! Now pick your package, date, and time slot below!'
      : 'Awesome! Fill in your details below and continue to in-app payment!';

  const toggleRule = (num: string) => {
    setAgreedRules((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  const handleToggleAllRules = () => {
    if (allRulesAgreed) {
      setAgreedRules({});
    } else {
      const next: Record<string, boolean> = {};
      houseRules.forEach((r) => {
        next[r.number] = true;
      });
      setAgreedRules(next);
    }
  };

  const handleSubmitBooking = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!checksComplete || !matchedStreet) {
      setSubmitError('Please complete all 3 driveway checks first.');
      return;
    }
    if (!selectedDate || !selectedTime) {
      setSubmitError('Please select an available date and start time.');
      return;
    }

    const cleanName = customerName.trim().slice(0, 60);
    const cleanEmail = customerEmail.trim().slice(0, 100);
    const cleanPhone = customerPhone.trim().slice(0, 25);
    const cleanHouse = houseNumber.trim().slice(0, 30);
    const cleanCar = carMakeModel.trim().slice(0, 80);
    const cleanNotes = notes.trim().slice(0, 500);

    if (cleanName.length < 2) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (cleanEmail.length < 5 || !cleanEmail.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.length < 7) {
      setSubmitError('Please enter a valid UK phone number.');
      return;
    }
    if (cleanHouse.length < 1) {
      setSubmitError('Please enter your house number or house name.');
      return;
    }
    if (cleanCar.length < 2) {
      setSubmitError('Please enter your car make & model.');
      return;
    }
    if (!seatsConfirmed) {
      setSubmitError(
        'Please confirm your vehicle has 5 seats or fewer (Bailey does not clean cars with more than 5 seats).',
      );
      return;
    }

    const appliedDiscountGBP = loyaltyMatchesBookingForm ? loyaltyTierInfo.discountGBP : 0;
    const finalPriceGBP = Math.max(0.05, Number((selectedPkg.priceGBP - appliedDiscountGBP).toFixed(2)));
    const serviceLabel =
      appliedDiscountGBP > 0
        ? `${selectedPkg.durationMinutes} Minute Service (Tier ${loyaltyTierInfo.tier} Loyalty Price: £${finalPriceGBP.toFixed(2)})`.slice(0, 100)
        : `${selectedPkg.durationMinutes} Minute Service (£${finalPriceGBP.toFixed(2)})`.slice(0, 100);
    const priceGBP = finalPriceGBP;
    const bookingId = generateBookingId();
    const cancelToken = generateCancelToken();
    const paymentReference = generatePaymentReference(bookingId);

    setSubmitting(true);
    try {
      // Fresh overlap check right before writing to prevent double bookings
      const [freshSchedSnap, freshSlotsSnap] = await Promise.all([
        getDoc(doc(db, 'availability', 'schedule')),
        getDocs(
          query(
            collection(db, 'bookedSlots'),
            where('status', '==', 'confirmed'),
            limit(60),
          ),
        ),
      ]);
      const latestSchedule = freshSchedSnap.exists()
        ? normalizeAvailabilitySchedule(freshSchedSnap.data() as Record<string, unknown>)
        : schedule;
      const latestBookedSlots: BookedSlotRecord[] = freshSlotsSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          bookingId: typeof data.bookingId === 'string' ? data.bookingId : d.id,
          date: typeof data.date === 'string' ? data.date : '',
          startTime: typeof data.startTime === 'string' ? data.startTime : '',
          durationMinutes:
            typeof data.durationMinutes === 'number' ? data.durationMinutes : 120,
          status: 'confirmed',
        };
      });
      setSchedule(latestSchedule);
      setBookedSlots(latestBookedSlots);

      const currentSlots = getCandidateTimeSlotsForDate(
        selectedDate,
        durationMinutes,
        latestSchedule,
        latestBookedSlots,
      );
      const chosenSlot = currentSlots.find((s) => s.time === selectedTime);
      if (!chosenSlot || !chosenSlot.available) {
        setSubmitError('Sorry, that time slot was just booked! Please pick another time.');
        setSubmitting(false);
        return;
      }

      const batch = writeBatch(db);
      const bookingRef = doc(db, 'bookings', bookingId);
      const slotRef = doc(db, 'bookedSlots', bookingId);

      batch.set(bookingRef, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        houseNumber: cleanHouse,
        street: matchedStreet.name,
        carMakeModel: cleanCar,
        seatsConfirmed: true,
        service: serviceLabel,
        durationMinutes,
        priceGBP,
        date: selectedDate,
        startTime: selectedTime,
        notes: cleanNotes,
        agreedRules: true,
        agreedCash: true,
        paymentMethod: 'monzo',
        paymentStatus: 'awaiting_payment',
        paymentReference,
        status: 'confirmed',
        cancelToken,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(slotRef, {
        bookingId,
        date: selectedDate,
        startTime: selectedTime,
        durationMinutes,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setBookedSlots((prev) => [
        ...prev,
        {
          id: bookingId,
          bookingId,
          date: selectedDate,
          startTime: selectedTime,
          durationMinutes,
          status: 'confirmed',
        },
      ]);
      void dispatchBookingEventPush('booked', bookingId);
      void fetch('/api/bookings/notify-booked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          cancelToken,
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          date: selectedDate,
          startTime: selectedTime,
          houseNumber: cleanHouse,
          streetName: matchedStreet.name,
          carMakeModel: cleanCar,
          serviceLabel,
          priceGBP,
          paymentReference,
        }),
      }).catch(() => {});

      setScreenshotConfirmed(false);
      setPaymentStepDone(false);
      setMarkingPaidOnPass(false);
      setPassPaymentError('');
      setCopiedRef(false);
      setConfirmedBooking({
        id: bookingId,
        cancelToken,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        houseNumber: cleanHouse,
        streetName: matchedStreet.name,
        carMakeModel: cleanCar,
        serviceLabel,
        priceGBP,
        durationMinutes,
        date: selectedDate,
        startTime: selectedTime,
        notes: cleanNotes,
        paymentMethod: 'monzo',
        paymentStatus: 'awaiting_payment',
        paymentReference,
      });
      setShowMonzoPayModal(true);
      setConfettiKey((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      if (isFirestoreNetworkUnavailable(error)) {
        setSubmitError(
          'Your device seems temporarily offline or could not reach the booking server. Check your internet connection and tap Book Clean again.',
        );
        return;
      }
      setSubmitError('Could not save your booking right now. Please try again.');
      handleFirestoreError(error, OperationType.WRITE, `bookings/${bookingId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyReference = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.paymentReference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      // Clipboard fallback not critical
    }
  };

  const handleMarkPaidFromPass = async () => {
    if (!confirmedBooking) return;
    setPassPaymentError('');
    setMarkingPaidOnPass(true);
    try {
      const res = await fetch('/api/bookings/mark-payment-submitted', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: confirmedBooking.id,
          cancelToken: confirmedBooking.cancelToken,
          clientEmail: confirmedBooking.email,
          clientPhone: confirmedBooking.phone,
          paymentMethod: 'monzo',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not notify Bailey right now.');
      }
      setConfirmedBooking((prev) =>
        prev
          ? {
              ...prev,
              paymentStatus:
                json.paymentStatus === 'paid' ? 'paid' : 'pending_owner_confirm',
              paymentMethod: 'monzo',
            }
          : prev,
      );
    } catch (err) {
      setPassPaymentError(
        err instanceof Error ? err.message : 'Could not update payment status.',
      );
    } finally {
      setMarkingPaidOnPass(false);
    }
  };

  const handleBookAnother = () => {
    setConfirmedBooking(null);
    setShowMonzoPayModal(false);
    setPaymentStepDone(false);
    setMarkingPaidOnPass(false);
    setPassPaymentError('');
    setCopiedRef(false);
    setScreenshotConfirmed(false);
    setSelectedTime('');
    setNotes('');
    setSubmitError('');
  };

  const handleDownloadBookingImage = () => {
    if (!confirmedBooking) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1120;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setScreenshotConfirmed(true);
        return;
      }

      // Background
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Card
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(48, 48, 984, 1024, 36);
      ctx.fill();
      ctx.stroke();

      // Header bar
      const isPaidConfirmed = confirmedBooking.paymentStatus === 'paid';
      ctx.fillStyle = isPaidConfirmed ? '#1d4ed8' : '#b45309';
      ctx.beginPath();
      ctx.roundRect(48, 48, 984, 150, [36, 36, 0, 0]);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px system-ui, -apple-system, sans-serif';
      ctx.fillText(siteContent.businessFullName, 92, 118);
      ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isPaidConfirmed ? '#bae6fd' : '#fef3c7';
      ctx.fillText(
        isPaidConfirmed
          ? 'OFFICIALLY CONFIRMED BOOKING PASS · PAID'
          : 'PROVISIONAL HOLD · NOT CONFIRMED UNTIL PAID & VERIFIED BY BAILEY',
        92,
        164,
      );

      const drawField = (label: string, value: string, y: number, accent = '#0f172a') => {
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(label.toUpperCase(), 92, y);
        ctx.fillStyle = accent;
        ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
        ctx.fillText(value, 92, y + 42);
      };

      const payStatusLabel = formatPaymentStatusLabel(confirmedBooking.paymentStatus, {
        waitingConfirmLabel: siteContent.monzoPayment.awaitingConfirmBadge,
        paidLabel: siteContent.monzoPayment.paidBadge,
      });

      drawField(
        'Date & Time',
        `${formatFriendlyDate(confirmedBooking.date)} at ${confirmedBooking.startTime}`,
        270,
        '#1d4ed8',
      );
      drawField(
        'Clean & Payment',
        `${confirmedBooking.serviceLabel} — ${payStatusLabel} (Ref ${confirmedBooking.paymentReference})`,
        380,
        isPaidConfirmed ? '#047857' : '#b45309',
      );
      drawField(
        'Driveway Address',
        `${confirmedBooking.houseNumber} ${confirmedBooking.streetName}`,
        490,
      );
      drawField(
        'Vehicle',
        `${confirmedBooking.carMakeModel} (5 seats max)`,
        600,
      );
      drawField(
        'Booked By',
        `${confirmedBooking.name} (${confirmedBooking.phone})`,
        710,
      );

      // Client Log In box
      ctx.fillStyle = '#eff6ff';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(88, 790, 904, 130, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('Need to view or cancel? Use Client Log In (no password):', 116, 840);
      ctx.fillStyle = '#1e40af';
      ctx.font = '24px monospace';
      ctx.fillText(`${confirmedBooking.email}  |  ${confirmedBooking.phone}`, 116, 886);

      // Footer checklist
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        'Checklist: Remove items · Park off road · Handbrake on · Leave unlocked & keys indoors',
        92,
        985,
      );
      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px monospace';
      ctx.fillText(`Ref: ${confirmedBooking.id}`, 92, 1030);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `Baileys-Booking-${confirmedBooking.date}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setScreenshotConfirmed(true);
    } catch {
      setScreenshotConfirmed(true);
    }
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <ConfettiExplosion burstKey={confettiKey} />
      <MonzoPayModal
        isOpen={Boolean(confirmedBooking && showMonzoPayModal)}
        booking={confirmedBooking}
        siteContent={siteContent}
        onClose={() => setShowMonzoPayModal(false)}
        onPayLater={() => {
          setShowMonzoPayModal(false);
          setPaymentStepDone(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPaymentUpdated={(result) => {
          setConfirmedBooking((prev) =>
            prev
              ? {
                  ...prev,
                  paymentStatus: result.paymentStatus,
                  paymentMethod: result.paymentMethod,
                }
              : prev,
          );
          setShowMonzoPayModal(false);
          setPaymentStepDone(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
      <div className="max-w-3xl mx-auto px-5 sm:px-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="space-y-5"
        >
          <div>
            <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
              <Car className="w-4 h-4 animate-wiggle" />
              <span>{siteContent.pageHeaders.bookKicker}</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {siteContent.pageHeaders.bookTitleStart}{' '}
              <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600 bg-clip-text text-transparent">
                {siteContent.pageHeaders.bookTitleHighlight}
              </span>
            </h1>
            <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
              {siteContent.pageHeaders.bookSubtitle} (£{packages[0]?.priceGBP ?? 10} or £{packages[1]?.priceGBP ?? 15})
            </p>
          </div>

          {/* 5-Seat Maximum Reminder */}
          <motion.div
            whileHover={{ y: -2 }}
            className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-300 flex items-start gap-3 shadow-xs"
          >
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 animate-wiggle" />
            <p className="text-xs sm:text-sm text-rose-950 font-semibold leading-relaxed">
              {siteContent.pageHeaders.bookSeatWarningText}
            </p>
          </motion.div>

          {/* Bailey's 50-Tier Loyalty Club Widget */}
          {!confirmedBooking && (
            <LoyaltyCardWidget compact onTierChange={setLoyaltyTierInfo} />
          )}

          {!confirmedBooking && (
            <div className="bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-2xl p-4 sm:p-5 shadow-[0_6px_0_0_rgba(139,92,246,0.16)]">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
                <span className={progressPercent === 100 ? 'text-emerald-700' : 'text-slate-800'}>
                  {progressMessage}
                </span>
                <span className="font-mono text-blue-600 tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-3.5 w-full rounded-full bg-sky-100 overflow-hidden p-0.5 border border-sky-200">
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.max(progressPercent, 4)}%` }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${
                    progressPercent === 100
                      ? 'btn-shimmer bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 animate-gradient-flow'
                      : 'bg-gradient-to-r from-blue-600 via-violet-500 to-cyan-500 animate-gradient-flow'
                  }`}
                />
              </div>
            </div>
          )}
        </motion.div>

        {confirmedBooking && !paymentStepDone ? (
          /* Post-Booking Monzo.me Checkout Step */
          <motion.section
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/75 to-emerald-50/70 border-2 border-blue-500 rounded-3xl p-6 sm:p-9 shadow-[0_10px_0_0_rgba(37,99,235,0.2)] space-y-6"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 animate-gradient-flow"
            />

            <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
              <div className="flex items-start gap-3.5">
                <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <CreditCard className="w-6 h-6" />
                </span>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-100 border border-amber-400 px-2.5 py-0.5 rounded-lg">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Provisional Hold · NOT Officially Confirmed Until Bailey Confirms Payment</span>
                  </span>
                  <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {siteContent.monzoPayment.checkoutTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatFriendlyDate(confirmedBooking.date)} at{' '}
                    <strong className="tabular-nums">{confirmedBooking.startTime}</strong> ·{' '}
                    {confirmedBooking.carMakeModel}
                  </p>
                </div>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-right shrink-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  Total Due
                </p>
                <p className="font-mono text-2xl font-extrabold tabular-nums">
                  £{confirmedBooking.priceGBP.toFixed(2)}
                </p>
              </div>
            </div>

            <div
              role="alert"
              className="p-4 rounded-2xl bg-gradient-to-r from-amber-100 via-orange-50 to-rose-50 border-2 border-amber-400 flex items-start gap-3 text-amber-950"
            >
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-display text-sm sm:text-base font-extrabold text-rose-950">
                  {siteContent.monzoPayment.unconfirmedWarningTitle}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {siteContent.monzoPayment.unconfirmedWarningBody}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {siteContent.monzoPayment.checkoutInstructions}
            </p>

            {/* Quick Reference & Payee Box */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white border-2 border-sky-200 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Your Payment Reference
                  </p>
                  <p className="font-mono text-xl font-extrabold text-blue-700 tracking-wide tabular-nums mt-0.5">
                    {confirmedBooking.paymentReference}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyReference()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-blue-900 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedRef ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Ref</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-white border-2 border-slate-200">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  Payee &amp; Clean Package
                </p>
                <p className="font-bold text-slate-900 text-sm mt-0.5">
                  {siteContent.monzoPayment.payeeDisplayName}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{confirmedBooking.serviceLabel}</p>
              </div>
            </div>

            {/* Embedded Monzo.me Payment Box */}
            <InAppPaymentBox
              bookingId={confirmedBooking.id}
              bookingName={confirmedBooking.name}
              date={confirmedBooking.date}
              startTime={confirmedBooking.startTime}
              priceGBP={confirmedBooking.priceGBP}
              paymentReference={confirmedBooking.paymentReference}
              cancelToken={confirmedBooking.cancelToken}
              clientEmail={confirmedBooking.email}
              clientPhone={confirmedBooking.phone}
              siteContent={siteContent}
              onPaymentUpdated={(result) => {
                setConfirmedBooking((prev) =>
                  prev
                    ? {
                        ...prev,
                        paymentStatus: result.paymentStatus,
                        paymentMethod: result.paymentMethod,
                      }
                    : prev,
                );
                setPaymentStepDone(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Non-Refundable Reminder */}
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-950">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-semibold leading-relaxed">
                {siteContent.monzoPayment.noRefundWarning}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentStepDone(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              I&apos;ll pay in a moment — show provisional Booking Pass (NOT confirmed yet)
            </button>
          </motion.section>
        ) : confirmedBooking ? (
          /* Booking Pass View — Shows Provisional Hold until Bailey confirms payment */
          <motion.section
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-2 rounded-3xl p-6 sm:p-9 shadow-[0_10px_0_0_rgba(16,185,129,0.22)] space-y-6 ${
              confirmedBooking.paymentStatus === 'paid' && screenshotConfirmed
                ? 'border-emerald-500'
                : 'border-amber-500'
            }`}
          >
            <div
              aria-hidden="true"
              className={`absolute top-0 left-0 right-0 h-2 animate-gradient-flow ${
                confirmedBooking.paymentStatus === 'paid'
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-500'
                  : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500'
              }`}
            />
            <div className="flex flex-wrap items-start justify-between gap-4 pt-1">
              <div className="flex items-start gap-4">
                <span
                  className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-xs ${
                    confirmedBooking.paymentStatus === 'paid'
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-500'
                      : 'bg-gradient-to-br from-amber-500 to-rose-500'
                  }`}
                >
                  {confirmedBooking.paymentStatus === 'paid' ? (
                    <PartyPopper className="w-6 h-6 animate-gentle-bob" />
                  ) : (
                    <Clock className="w-6 h-6 animate-gentle-bob" />
                  )}
                </span>
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
                    {confirmedBooking.paymentStatus === 'paid'
                      ? siteContent.pageHeaders.bookConfirmedTitle
                      : siteContent.monzoPayment.pendingPassTitle}
                  </h2>
                  <p className="mt-1 text-sm sm:text-base text-slate-800">
                    Thanks, <strong>{confirmedBooking.name}</strong>! Status:{' '}
                    <strong>
                      {formatPaymentStatusLabel(confirmedBooking.paymentStatus, {
                        waitingConfirmLabel: siteContent.monzoPayment.awaitingConfirmBadge,
                        paidLabel: siteContent.monzoPayment.paidBadge,
                      })}
                    </strong>{' '}
                    (Ref: <span className="font-mono font-bold">{confirmedBooking.paymentReference}</span>).
                  </p>
                </div>
              </div>

              {confirmedBooking.paymentStatus === 'awaiting_payment' && (
                <button
                  type="button"
                  onClick={() => {
                    setPaymentStepDone(false);
                    setShowMonzoPayModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pay £{confirmedBooking.priceGBP.toFixed(2)} via Monzo Pay</span>
                </button>
              )}
            </div>

            {confirmedBooking.paymentStatus === 'awaiting_payment' && (
              <div className="space-y-2.5">
                {passPaymentError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-900 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{passPaymentError}</span>
                  </div>
                )}
                <button
                  type="button"
                  disabled={markingPaidOnPass}
                  onClick={() => void handleMarkPaidFromPass()}
                  className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {markingPaidOnPass
                      ? 'Notifying Bailey to Confirm...'
                      : siteContent.monzoPayment.confirmPaidButtonLabel ||
                        "I've Paid via Monzo.me — Notify Bailey to Confirm"}
                  </span>
                </button>
              </div>
            )}

            {confirmedBooking.paymentStatus !== 'paid' && (
              <div
                role="alert"
                className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border-2 border-rose-400 flex items-start gap-3.5 text-rose-950"
              >
                <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-display text-sm sm:text-base font-extrabold">
                    {siteContent.monzoPayment.unconfirmedWarningTitle}
                  </p>
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {siteContent.monzoPayment.unconfirmedWarningBody}
                  </p>
                  <p className="text-xs font-bold text-rose-900 pt-0.5">
                    Confirmation email will be sent to:{' '}
                    <span className="font-mono underline">{confirmedBooking.email}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Required Screenshot Prompt Banner */}
            <div
              role="alert"
              className={`p-4 sm:p-5 rounded-2xl border-2 flex items-start gap-3.5 ${
                screenshotConfirmed
                  ? 'bg-emerald-100/90 border-emerald-400 text-emerald-950'
                  : 'bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 border-amber-500 text-amber-950'
              }`}
            >
              {screenshotConfirmed ? (
                <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <Camera className="w-6 h-6 text-amber-700 shrink-0 mt-0.5 animate-wiggle" />
              )}
              <div className="space-y-1">
                <p className="font-display text-base sm:text-lg font-extrabold">
                  {screenshotConfirmed
                    ? siteContent.bookingFlow.screenshotDoneTitle
                    : siteContent.pageHeaders.bookScreenshotTitle}
                </p>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {screenshotConfirmed
                    ? siteContent.bookingFlow.screenshotDoneBody
                    : siteContent.pageHeaders.bookScreenshotBody}
                </p>
              </div>
            </div>

            {/* Clean Screenshot-Ready Booking Pass */}
            <div
              id="booking-screenshot-pass"
              className="bg-white border-2 border-slate-900 rounded-3xl overflow-hidden shadow-md"
            >
              <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-cyan-700 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-display text-base sm:text-lg font-extrabold">
                    {siteContent.businessFullName}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
                    {confirmedBooking.paymentStatus === 'paid' ? 'Official Booking Pass' : 'Provisional Booking Pass'} · Ref {confirmedBooking.paymentReference} ·{' '}
                    {siteContent.heroBadgeLocation}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-slate-950 text-xs font-extrabold uppercase tracking-wide ${
                    confirmedBooking.paymentStatus === 'paid' ? 'bg-emerald-400' : 'bg-amber-300'
                  }`}
                >
                  {formatPaymentStatusLabel(confirmedBooking.paymentStatus, {
                    waitingConfirmLabel: siteContent.monzoPayment.awaitingConfirmBadge,
                    paidLabel: siteContent.monzoPayment.paidBadge,
                  })}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Date &amp; Time
                    </p>
                    <p className="font-display text-lg font-extrabold text-blue-700 mt-0.5 tabular-nums">
                      {formatFriendlyDate(confirmedBooking.date)} at {confirmedBooking.startTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Clean &amp; Payment
                    </p>
                    <p className="font-display text-base font-extrabold text-emerald-700 mt-0.5">
                      {confirmedBooking.serviceLabel} · {formatPaymentMethodLabel(confirmedBooking.paymentMethod)} ({confirmedBooking.paymentReference})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Address
                    </p>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {confirmedBooking.houseNumber} {confirmedBooking.streetName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Vehicle
                    </p>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {confirmedBooking.carMakeModel} (5 seats max)
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 text-xs text-slate-700 space-y-1">
                  <p className="font-bold text-slate-900">
                    Client Log In (View, Pay or Cancel Anytime — No Password):
                  </p>
                  <p className="font-mono text-slate-800 break-all tabular-nums">
                    Email: {confirmedBooking.email} · Phone: {confirmedBooking.phone}
                  </p>
                  <p className="text-slate-500 pt-1">
                    {siteContent.bookingFlow.dayOfChecklistLine}
                  </p>
                </div>
              </div>
            </div>

            {/* Mandatory Screenshot Confirmation Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setScreenshotConfirmed(true)}
                className={`py-3.5 px-5 rounded-2xl font-extrabold text-sm cursor-pointer flex items-center justify-center gap-2 border-2 transition-colors ${
                  screenshotConfirmed
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'btn-shimmer bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-slate-950 border-amber-600 shadow-[0_4px_0_0_rgba(180,83,9,0.28)]'
                }`}
              >
                {screenshotConfirmed ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{siteContent.bookingFlow.screenshotConfirmedButton}</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5" />
                    <span>{siteContent.bookingFlow.screenshotConfirmButton}</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleDownloadBookingImage}
                className="py-3.5 px-5 rounded-2xl bg-white hover:bg-sky-50 border-2 border-blue-400 text-blue-900 font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{siteContent.bookingFlow.downloadPassButton}</span>
              </motion.button>
            </div>

            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs sm:text-sm text-slate-700 space-y-2">
              <p className="font-bold text-slate-900 flex items-center gap-2">
                {confirmedBooking.paymentStatus === 'paid' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>
                  {confirmedBooking.paymentStatus === 'paid'
                    ? 'Your payment and appointment are officially confirmed!'
                    : 'Your time slot is provisionally held — waiting for Bailey to confirm your payment'}
                </span>
              </p>
              <p>
                Keep your screenshot safe! Your appointment will only go ahead once Bailey confirms receipt of your payment and emails <span className="font-mono font-bold">{confirmedBooking.email}</span>. Anytime you want to view, complete payment, cancel, or update your car notes, log in using your email &amp; phone number. (Cancellations reopen the slot; paid fees are non-refundable.)
              </p>
              {screenshotConfirmed ? (
                <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2">
                  <a
                    href="#client-login"
                    className="font-bold text-indigo-700 hover:underline"
                  >
                    Open Client Log In (Email &amp; Phone) →
                  </a>
                  <a
                    href={`#manage-booking?id=${encodeURIComponent(confirmedBooking.id)}&token=${encodeURIComponent(confirmedBooking.cancelToken)}`}
                    className="font-bold text-blue-700 hover:underline"
                  >
                    Direct booking link →
                  </a>
                </div>
              ) : (
                <p className="text-xs font-bold text-amber-800 pt-1">
                  Tap &ldquo;I&apos;ve Taken a Screenshot!&rdquo; or &ldquo;Download Booking Pass (PNG)&rdquo; above to unlock Client Log In &amp; next steps.
                </p>
              )}
            </div>

            <NotifyOwnerActions
              title={siteContent.bookingFlow.notifyOwnerTitle}
              subtitle="Send an email, message Bailey on Telegram, or copy the booking message anytime."
              emailHref={buildNotifyEmailHref(
                contact.email,
                `New Booking: ${confirmedBooking.date} at ${confirmedBooking.startTime}`,
                buildBookingMessageText({
                  name: confirmedBooking.name,
                  date: confirmedBooking.date,
                  startTime: confirmedBooking.startTime,
                  houseNumber: confirmedBooking.houseNumber,
                  streetName: confirmedBooking.streetName,
                  carMakeModel: confirmedBooking.carMakeModel,
                  serviceLabel: confirmedBooking.serviceLabel,
                  priceGBP: confirmedBooking.priceGBP,
                  paymentReference: confirmedBooking.paymentReference,
                }),
              )}
              telegramUrl={contact.telegramUrl}
              telegramHandle={contact.telegramHandle}
              messageText={buildBookingMessageText({
                name: confirmedBooking.name,
                date: confirmedBooking.date,
                startTime: confirmedBooking.startTime,
                houseNumber: confirmedBooking.houseNumber,
                streetName: confirmedBooking.streetName,
                carMakeModel: confirmedBooking.carMakeModel,
                serviceLabel: confirmedBooking.serviceLabel,
                priceGBP: confirmedBooking.priceGBP,
                paymentReference: confirmedBooking.paymentReference,
              })}
            />

            <p className="text-xs text-slate-600 leading-relaxed">
              Questions? Email <strong>{contact.email}</strong> or message Bailey on Telegram (
              <strong className="font-mono">{contact.telegramHandle}</strong>).
            </p>

            <div className="flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setConfettiKey((k) => k + 1)}
                className="px-4 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold cursor-pointer"
              >
                {siteContent.bookingFlow.popConfettiButton}
              </motion.button>
              <motion.button
                type="button"
                disabled={!screenshotConfirmed}
                whileHover={screenshotConfirmed ? { scale: 1.05 } : undefined}
                whileTap={screenshotConfirmed ? { scale: 0.95 } : undefined}
                onClick={handleBookAnother}
                className="px-4 py-2.5 rounded-xl bg-white border-2 border-emerald-400 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed text-emerald-900 text-xs sm:text-sm font-bold cursor-pointer"
              >
                {screenshotConfirmed
                  ? siteContent.bookingFlow.bookAnotherButton
                  : 'Screenshot First to Book Another'}
              </motion.button>
            </div>
          </motion.section>
        ) : (
          <>
            {/* 1. Street Check */}
            <motion.section
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/70 to-cyan-50/70 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(14,165,233,0.16)]"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-sky-500 animate-gradient-flow"
              />
              <div className="flex items-center justify-between gap-4 pt-1">
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {siteContent.bookingFlow.step1Title}
                </h2>
                {streetVerified && (
                  <motion.span
                    initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 15 }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-xl border border-emerald-300"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{matchedStreet?.shortName}</span>
                  </motion.span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-600">
                I only clean cars (max 5 seats) on these {streets.length} streets in {siteContent.heroBadgeLocation}.
              </p>

              <div
                className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
                role="radiogroup"
                aria-label="Select your street"
              >
                {streets.map((street) => {
                  const isSelected = selectedStreetId === street.id;
                  return (
                    <motion.button
                      key={street.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                      onClick={() => setSelectedStreetId(street.id)}
                      className={`flex items-center justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-gradient-to-r from-sky-100 to-blue-50 shadow-[0_4px_0_0_rgba(37,99,235,0.2)]'
                          : 'border-sky-200 hover:border-blue-400 bg-white'
                      }`}
                    >
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        {street.name}
                      </span>
                      <MapPin
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-blue-600 animate-gentle-bob' : 'text-sky-500'
                        }`}
                      />
                    </motion.button>
                  );
                })}

                <motion.button
                  type="button"
                  role="radio"
                  aria-checked={isOtherStreet}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                  onClick={() => setSelectedStreetId('other')}
                  className={`flex items-center justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                    isOtherStreet
                      ? 'border-red-500 bg-red-50'
                      : 'border-slate-200 hover:border-rose-300 bg-white'
                  }`}
                >
                  <span className="font-bold text-sm sm:text-base text-slate-900">
                    {siteContent.bookingFlow.otherStreetLabel}
                  </span>
                  <AlertCircle
                    className={`w-4 h-4 shrink-0 ${
                      isOtherStreet ? 'text-red-600' : 'text-slate-400'
                    }`}
                  />
                </motion.button>
              </div>

              <AnimatePresence mode="wait">
                {isOtherStreet && (
                  <motion.div
                    key="other-warning"
                    initial={{ opacity: 0, height: 0, y: 4 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-4 overflow-hidden"
                    role="alert"
                  >
                    <div className="p-4 rounded-2xl bg-red-50 border-2 border-red-200 flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-900">
                        {siteContent.bookingFlow.otherStreetSorryPrefix}{' '}
                        {streets.map((s) => s.name).join(', ')}.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>

            {/* 2. Agree to the 6 Rules */}
            <motion.section
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="relative overflow-hidden bg-gradient-to-br from-white via-violet-50/60 to-amber-50/50 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.16)]"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 via-fuchsia-400 to-amber-400 animate-gradient-flow"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {siteContent.bookingFlow.step2TitlePrefix} {houseRules.length} {siteContent.navLabels.rules.toLowerCase()}
                </h2>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.07, rotate: -1 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={handleToggleAllRules}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 hover:from-amber-400 hover:to-yellow-500 text-xs font-bold transition-colors cursor-pointer shadow-[0_3px_0_0_rgba(180,83,9,0.22)]"
                >
                  {allRulesAgreed ? 'Untick all' : `${siteContent.bookingFlow.agreeAllLabel} (${houseRules.length})`}
                </motion.button>
              </div>

              <div className="mt-4 space-y-2.5">
                {houseRules.map((rule) => {
                  const checked = !!agreedRules[rule.number];
                  return (
                    <motion.label
                      key={rule.number}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.99 }}
                      className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-gradient-to-r from-sky-50 to-indigo-50 border-blue-400'
                          : 'bg-white border-slate-200 hover:border-violet-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRule(rule.number)}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0 cursor-pointer"
                      />
                      <span className="text-sm font-medium text-slate-800">
                        <span className="font-mono text-violet-700 font-extrabold mr-2">
                          {rule.number}.
                        </span>
                        {rule.shortConsent}
                      </span>
                    </motion.label>
                  );
                })}
              </div>
            </motion.section>

            {/* 3. Agree to Monzo Online Payment & Non-Refund Policy */}
            <motion.section
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="relative overflow-hidden bg-gradient-to-br from-white via-emerald-50/65 to-teal-50/70 backdrop-blur-sm border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(16,185,129,0.16)]"
            >
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-green-500 animate-gradient-flow"
              />
              <div className="flex items-center justify-between gap-4 pt-1">
                <h2 className="font-display text-xl font-extrabold text-slate-900">
                  {siteContent.bookingFlow.step3Title}
                </h2>
                <CreditCard className="w-6 h-6 text-emerald-600 shrink-0 animate-wiggle" />
              </div>

              <motion.label
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className={`mt-4 flex items-start gap-3.5 p-4 rounded-2xl border-2 transition-colors cursor-pointer ${
                  agreedCash
                    ? 'bg-emerald-50/90 border-emerald-500'
                    : 'bg-white border-emerald-200 hover:border-emerald-400'
                }`}
              >
                <input
                  type="checkbox"
                  checked={agreedCash}
                  onChange={(e) => setAgreedCash(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700 shrink-0 cursor-pointer"
                />
                <span className="text-sm font-bold text-slate-900 leading-relaxed">
                  {siteContent.bookingFlow.cashAgreementText}
                </span>
              </motion.label>

              <p className="mt-3 text-xs font-semibold text-rose-800 bg-rose-50/90 border border-rose-200 rounded-xl px-3.5 py-2 leading-relaxed">
                {siteContent.monzoPayment.noRefundWarning}
              </p>
            </motion.section>

            {/* 4. Choose Date, Time & Complete Booking Form */}
            {!checksComplete ? (
              <motion.section
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className="bg-white/95 backdrop-blur-sm border-2 border-slate-200 rounded-3xl p-6 sm:p-8 text-center space-y-2 shadow-sm"
              >
                <span className="relative inline-flex w-14 h-14 rounded-2xl bg-sky-50 border-2 border-sky-200 items-center justify-center mx-auto animate-gentle-bob">
                  <Lock className="w-7 h-7 text-slate-500" />
                </span>
                <h2 className="font-display text-xl font-extrabold text-slate-700">
                  Booking Calendar Locked
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Complete the 3 checks above (your street, the {houseRules.length} rules, and the payment &amp; no-refund policy) to pick your date, time, and finish booking right here.
                </p>
              </motion.section>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                onSubmit={handleSubmitBooking}
                className="space-y-8"
              >
                {/* Step 4A: Package, Date & Time Slot Picker */}
                <section className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/75 to-indigo-50/70 backdrop-blur-sm border-2 border-blue-400 rounded-3xl p-6 sm:p-8 shadow-[0_10px_0_0_rgba(37,99,235,0.18)] space-y-6">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-600 animate-gradient-flow"
                  />
                  <div className="pt-1">
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span>4. {siteContent.bookingFlow.step4Title}</span>
                    </h2>
                    {schedule.holidayNotice && (
                      <p className="mt-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm font-semibold text-amber-950">
                        {schedule.holidayNotice}
                      </p>
                    )}
                  </div>

                  {/* Clean Package Toggle */}
                  <div>
                    <p className="text-sm font-bold text-slate-800 mb-2.5">
                      Choose your clean length:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {packages.map((pkg) => {
                        const active = selectedPkgId === pkg.id;
                        return (
                          <motion.button
                            key={pkg.id}
                            type="button"
                            whileHover={{ y: -2, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedPkgId(pkg.id)}
                            className={`p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
                              active
                                ? pkg.id === '180'
                                  ? 'border-blue-600 bg-gradient-to-r from-sky-100 to-indigo-100 shadow-xs'
                                  : 'border-amber-500 bg-gradient-to-r from-amber-100 to-yellow-100 shadow-xs'
                                : 'border-slate-200 bg-white hover:border-sky-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display font-extrabold text-slate-900">
                                {pkg.durationMinutes} Mins ({pkg.shortTitle})
                              </span>
                              <div className="text-right">
                                {loyaltyTierInfo.discountGBP > 0 ? (
                                  <div>
                                    <span className="text-xs text-slate-400 line-through">£{pkg.priceGBP}</span>
                                    <span className="ml-1.5 font-mono text-lg font-extrabold text-emerald-700 tabular-nums">
                                      £{Math.max(0.05, Number((pkg.priceGBP - loyaltyTierInfo.discountGBP).toFixed(2))).toFixed(2)}
                                    </span>
                                    <p className="text-[10px] font-bold text-amber-700">
                                      {loyaltyTierInfo.isOwnerPreview
                                        ? `Tier 50 Owner Preview (-£${loyaltyTierInfo.discountGBP.toFixed(2)} · Not a real client account)`
                                        : `Tier ${loyaltyTierInfo.tier} (-£${loyaltyTierInfo.discountGBP.toFixed(2)})`}
                                    </p>
                                  </div>
                                ) : (
                                  <span className="font-mono text-lg font-extrabold text-blue-700 tabular-nums">
                                    £{pkg.priceGBP}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">
                              {pkg.id === '180'
                                ? 'Includes electric seat & mat stain cleaner + crevice brush!'
                                : 'Basic wipe-down & quick vacuum (no electric stain cleaner).'}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date Picker Grid */}
                  <div>
                    <p className="text-sm font-bold text-slate-800 mb-2.5">
                      Pick an available date (next 6 weeks):
                    </p>
                    {slotsLoading ? (
                      <p className="text-sm text-slate-500">Checking Bailey’s live calendar...</p>
                    ) : openDatesSet.size === 0 ? (
                      <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-sm font-semibold text-amber-950">
                        No open slots are currently shown in the next 6 weeks — Bailey may be away on holiday or fully booked. Please check back soon, email {contact.email}, or message {contact.telegramHandle} on Telegram!
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 max-h-64 overflow-y-auto p-1">
                        {upcomingDates.map((iso, dIdx) => {
                          const isOpen = openDatesSet.has(iso);
                          const isSelected = selectedDate === iso;
                          const { weekday, dayNum, month } = formatShortChipDate(iso);
                          return (
                            <motion.button
                              key={iso}
                              type="button"
                              disabled={!isOpen}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ type: 'spring', stiffness: 360, damping: 22, delay: Math.min(dIdx * 0.012, 0.25) }}
                              whileHover={isOpen ? { y: -2, scale: 1.05 } : undefined}
                              whileTap={isOpen ? { scale: 0.94 } : undefined}
                              onClick={() => {
                                setSelectedDate(iso);
                                setSelectedTime('');
                              }}
                              className={`p-2 rounded-xl border-2 text-center transition-colors ${
                                isSelected
                                  ? 'border-blue-600 bg-blue-600 text-white shadow-sm cursor-pointer'
                                  : isOpen
                                  ? 'border-sky-200 bg-white hover:border-blue-400 hover:bg-sky-50 text-slate-900 cursor-pointer'
                                  : 'border-slate-100 bg-slate-100/80 text-slate-400 cursor-not-allowed opacity-60'
                              }`}
                            >
                              <span className="block text-[10px] font-bold uppercase">
                                {weekday}
                              </span>
                              <span className="block font-mono text-base font-extrabold tabular-nums">
                                {dayNum}
                              </span>
                              <span className="block text-[10px] font-semibold">
                                {month}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Time Slots for Chosen Date */}
                  {selectedDate && openDatesSet.has(selectedDate) && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 340, damping: 22 }}
                    >
                      <p className="text-sm font-bold text-slate-800 mb-2.5 flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-blue-600 animate-gentle-bob" />
                        <span>
                          Pick a start time on {formatFriendlyDate(selectedDate)}:
                        </span>
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {timeSlotsForDay.map((slot, sIdx) => {
                          const active = selectedTime === slot.time;
                          return (
                            <motion.button
                              key={slot.time}
                              type="button"
                              disabled={!slot.available}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ type: 'spring', stiffness: 360, damping: 20, delay: sIdx * 0.04 }}
                              whileHover={slot.available ? { y: -2, scale: 1.04 } : undefined}
                              whileTap={slot.available ? { scale: 0.95 } : undefined}
                              onClick={() => setSelectedTime(slot.time)}
                              className={`px-3 py-2.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-bold transition-colors tabular-nums ${
                                active
                                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs cursor-pointer'
                                  : slot.available
                                  ? 'border-sky-200 bg-white hover:border-blue-500 hover:bg-sky-50 text-slate-900 cursor-pointer'
                                  : 'border-slate-200 bg-slate-100 text-slate-400 line-through cursor-not-allowed'
                              }`}
                            >
                              {slot.time} – {slot.endTime}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </section>

                {/* Step 4B: Customer Questions */}
                <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-violet-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(139,92,246,0.16)] space-y-5">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400 animate-gradient-flow"
                  />
                  <div className="pt-1">
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                      <User className="w-5 h-5 text-violet-600" />
                      <span>5. Your Details &amp; Car Questions</span>
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      So Bailey knows which driveway to walk to and which car to clean.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-name" className="block text-sm font-bold text-slate-800">
                        Your full name *
                      </label>
                      <input
                        id="bk-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={60}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Sarah Johnson"
                        className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label htmlFor="bk-phone" className="block text-sm font-bold text-slate-800">
                        Phone number (call or text) *
                      </label>
                      <input
                        id="bk-phone"
                        type="tel"
                        required
                        minLength={7}
                        maxLength={25}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="e.g. 07700 900123"
                        className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label htmlFor="bk-email" className="block text-sm font-bold text-slate-800">
                        Email address *
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        required
                        minLength={5}
                        maxLength={100}
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label htmlFor="bk-house" className="block text-sm font-bold text-slate-800">
                        House number &amp; street *
                      </label>
                      <div className="mt-1.5 flex items-center gap-2">
                        <input
                          id="bk-house"
                          type="text"
                          required
                          minLength={1}
                          maxLength={30}
                          value={houseNumber}
                          onChange={(e) => setHouseNumber(e.target.value)}
                          placeholder="No. 12"
                          className="w-24 px-3 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                        />
                        <span className="text-sm font-bold text-slate-700 truncate">
                          {matchedStreet?.name}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-car" className="block text-sm font-bold text-slate-800">
                      Car make, model &amp; colour *
                    </label>
                    <input
                      id="bk-car"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={carMakeModel}
                      onChange={(e) => setCarMakeModel(e.target.value)}
                      placeholder="e.g. Blue Ford Fiesta (5 seats)"
                      className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-colors ${
                      seatsConfirmed
                        ? 'bg-emerald-50 border-emerald-400'
                        : 'bg-rose-50/70 border-rose-200 hover:border-rose-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={seatsConfirmed}
                      onChange={(e) => setSeatsConfirmed(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-emerald-600 shrink-0 cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      I confirm my car has 5 seats or fewer (Bailey does NOT clean 6/7-seaters or commercial vans). *
                    </span>
                  </label>

                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="bk-notes" className="block text-sm font-bold text-slate-800">
                        Any items to keep inside or extra notes? (Optional)
                      </label>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">
                        {notes.length}/500
                      </span>
                    </div>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      maxLength={500}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Please keep the child seat and phone cable inside, or mention any seat stains."
                      className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-200 text-xs sm:text-sm font-semibold text-red-900 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {loyaltyTierInfo.isOwnerPreview && (
                    <div className="p-3 rounded-2xl bg-violet-50 border border-violet-300 text-xs font-semibold text-violet-950">
                      Owner Preview Mode active (simulated Tier 50 top-tier display — not a real client account). Real bookings placed here charge the client’s actual earned rate.
                    </div>
                  )}

                  {!loyaltyTierInfo.isOwnerPreview &&
                    verifiedClient &&
                    !loyaltyMatchesBookingForm &&
                    loyaltyTierInfo.discountGBP > 0 && (
                      <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950">
                        Your loyalty discount is verified for{' '}
                        <strong>
                          {verifiedClient.name || verifiedClient.email} ({verifiedClient.email})
                        </strong>
                        . To apply that Tier {loyaltyTierInfo.tier} (£{loyaltyTierInfo.discountGBP.toFixed(2)} off) reward, make sure the booking email and phone above match that account.
                      </div>
                    )}

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    disabled={submitting || !selectedDate || !selectedTime}
                    className={`${
                      selectedDate && selectedTime && !submitting ? 'btn-shimmer' : ''
                    } w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 disabled:from-slate-300 disabled:to-slate-400 text-white font-extrabold text-base transition-colors cursor-pointer shadow-[0_5px_0_0_rgba(30,58,138,0.28)] flex items-center justify-center gap-2`}
                  >
                    <Sparkles className="w-5 h-5 animate-spin-slow" />
                    <span>
                      {submitting
                        ? 'Locking Slot & Opening Payment...'
                        : selectedDate && selectedTime
                        ? `${siteContent.bookingFlow.submitButtonLabel} (${formatFriendlyDate(selectedDate)} at ${selectedTime} · £${(
                            loyaltyMatchesBookingForm
                              ? Math.max(0.05, Number((selectedPkg.priceGBP - loyaltyTierInfo.discountGBP).toFixed(2)))
                              : selectedPkg.priceGBP
                          ).toFixed(2)})`
                        : 'Pick a Date & Time Above First'}
                    </span>
                  </motion.button>
                </section>
              </motion.form>
            )}
          </>
        )}

        {/* Who do I deliver my services to? */}
        <section className="bg-gradient-to-br from-white via-amber-50/55 to-yellow-50/70 backdrop-blur-sm border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(245,158,11,0.15)]">
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            {siteContent.pageHeaders.bookServiceAreaTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            I only deliver my services to people who live in{' '}
            <strong className="text-slate-900">
              {streets.map((s) => s.shortName).join(', ')}
            </strong>{' '}
            in {siteContent.heroBadgeLocation} (cars with 5 seats max).
          </p>
        </section>

        {/* Contact Information */}
        <section className="bg-gradient-to-br from-white via-sky-50/70 to-indigo-50/70 backdrop-blur-sm border-2 border-sky-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(14,165,233,0.16)]">
          <h2 className="font-display text-xl font-extrabold text-slate-900">{siteContent.pageHeaders.bookContactTitle}</h2>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <motion.a
              whileHover={{ scale: 1.04, y: -2 }}
              href={`mailto:${contact.email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-sky-200 hover:border-blue-500 text-slate-800 font-semibold transition-colors shadow-xs"
            >
              <Mail className="w-4 h-4 text-blue-600" />
              <span>{contact.email}</span>
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.04, y: -2 }}
              href={contact.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-violet-200 hover:border-violet-500 text-slate-800 font-semibold transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-violet-600" />
              <span>Telegram: {contact.telegramHandle}</span>
            </motion.a>
          </div>
        </section>
      </div>
    </div>
  );
}
