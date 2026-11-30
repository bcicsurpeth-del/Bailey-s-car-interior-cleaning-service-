import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  MessageCircle,
  MessageSquareOff,
  MessageSquarePlus,
  Send,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from '@firebase/firestore';
import { PageId } from '../data/baileyData';
import { useSiteContent } from '../context/SiteContentContext';
import { ReviewSentimentChart } from '../components/ReviewSentimentChart';
import { TopLoyalClientsLeaderboard } from '../components/TopLoyalClientsLeaderboard';
import {
  db,
  handleFirestoreError,
  isFirestoreNetworkUnavailable,
  OperationType,
} from '../firebase';

interface PublicReview {
  id: string;
  name: string;
  street: string;
  service: string;
  rating: number;
  comment: string;
  allowComments: boolean;
  createdAtMs: number;
}

interface ReviewComment {
  id: string;
  authorName: string;
  body: string;
  createdAtMs: number;
}

const REVIEW_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 50,
  COMMENT_MIN: 5,
  COMMENT_MAX: 500,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

const COMMENT_LIMITS = {
  AUTHOR_MIN: 2,
  AUTHOR_MAX: 50,
  BODY_MIN: 2,
  BODY_MAX: 300,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
} as const;

function formatReviewDate(ms: number): string {
  if (!ms) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function generateReviewId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  const id = `rev-${Date.now()}-${randomPart}`;
  return REVIEW_LIMITS.ID_PATTERN.test(id) ? id.slice(0, 128) : `rev-${Date.now()}`;
}

function generateCommentId(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  const id = `cmt-${Date.now()}-${randomPart}`;
  return COMMENT_LIMITS.ID_PATTERN.test(id) ? id.slice(0, 128) : `cmt-${Date.now()}`;
}

const CLIENT_SESSION_KEY = 'bailey_client_session_v1';

function normalizePhoneKey(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0044') && digits.length >= 13) return `0${digits.slice(4)}`;
  if (digits.startsWith('44') && digits.length >= 11) return `0${digits.slice(2)}`;
  return digits;
}

async function computeActiveClientOwnerHash(): Promise<string | undefined> {
  try {
    const raw = sessionStorage.getItem(CLIENT_SESSION_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (
      parsed.mode !== 'client' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.phone !== 'string'
    ) {
      return undefined;
    }
    const cleanEmail = parsed.email.trim().toLowerCase();
    const normPhone = normalizePhoneKey(parsed.phone);
    if (!cleanEmail || !normPhone || !window.crypto?.subtle) return undefined;
    const encoded = new TextEncoder().encode(`bailey-review-owner:${cleanEmail}|${normPhone}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return undefined;
  }
}

interface ReviewsPageProps {
  onNavigate?: (page: PageId) => void;
}

export function ReviewsPage({ onNavigate }: ReviewsPageProps) {
  const { siteContent } = useSiteContent();
  const streetNames = useMemo(
    () => siteContent.streets.map((s) => s.name),
    [siteContent.streets],
  );
  const serviceOptions = useMemo(
    () =>
      siteContent.packages
        .slice()
        .reverse()
        .map((p) => `${p.durationMinutes} Minute Service (£${p.priceGBP})`),
    [siteContent.packages],
  );

  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [name, setName] = useState('');
  const [street, setStreet] = useState<string>(streetNames[0] || '');
  const [service, setService] = useState<string>(serviceOptions[0] || '');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [allowComments, setAllowComments] = useState<boolean>(true);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Per-review comments state
  const [commentsByReview, setCommentsByReview] = useState<Record<string, ReviewComment[]>>({});
  const [openReplyForId, setOpenReplyForId] = useState<string | null>(null);
  const [replyName, setReplyName] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState('');

  useEffect(() => {
    if (streetNames.length > 0 && !streetNames.includes(street)) {
      setStreet(streetNames[0]);
    }
  }, [streetNames, street]);

  useEffect(() => {
    if (serviceOptions.length > 0 && !serviceOptions.includes(service)) {
      setService(serviceOptions[0]);
    }
  }, [serviceOptions, service]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');

    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('rating', '>=', 1),
      where('rating', '<=', 5),
      limit(50),
    );

    void getDocs(reviewsQuery)
      .then((snapshot) => {
        if (cancelled) return;
        const items: PublicReview[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
          return {
            id: docSnap.id,
            name: typeof data.name === 'string' ? data.name : 'Client',
            street: typeof data.street === 'string' ? data.street : '',
            service: typeof data.service === 'string' ? data.service : '',
            rating: typeof data.rating === 'number' ? data.rating : 5,
            comment: typeof data.comment === 'string' ? data.comment : '',
            allowComments: data.allowComments !== false,
            createdAtMs: ts,
          };
        });
        setReviews(items);
        setLoading(false);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoading(false);
        setLoadError('Could not load reviews right now. Please check your connection and refresh.');
        if (!isFirestoreNetworkUnavailable(error)) {
          handleFirestoreError(error, OperationType.LIST, 'reviews');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const commentableReviewIdsKey = useMemo(
    () =>
      reviews
        .filter((r) => r.allowComments)
        .map((r) => r.id)
        .sort()
        .join(','),
    [reviews],
  );

  // Fetch comments once for reviews that have comments enabled
  useEffect(() => {
    const ids = commentableReviewIdsKey ? commentableReviewIdsKey.split(',') : [];
    if (ids.length === 0) {
      setCommentsByReview({});
      return;
    }

    let cancelled = false;
    void Promise.all(
      ids.map(async (reviewId) => {
        const commentsQuery = query(
          collection(db, 'reviews', reviewId, 'comments'),
          where('status', '==', 'public'),
          limit(25),
        );
        const snapshot = await getDocs(commentsQuery);
        const parsed: ReviewComment[] = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data();
            const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
            return {
              id: docSnap.id,
              authorName: typeof data.authorName === 'string' ? data.authorName : 'Visitor',
              body: typeof data.body === 'string' ? data.body : '',
              createdAtMs: ts,
            };
          })
          .sort((a, b) => a.createdAtMs - b.createdAtMs);
        return [reviewId, parsed] as const;
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        const map: Record<string, ReviewComment[]> = {};
        for (const [revId, list] of entries) {
          map[revId] = list;
        }
        setCommentsByReview(map);
      })
      .catch((error) => {
        if (!cancelled) {
          handleFirestoreError(error, OperationType.LIST, 'reviews/comments');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [commentableReviewIdsKey]);

  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [reviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess(false);

    const trimmedName = name.trim().slice(0, REVIEW_LIMITS.NAME_MAX);
    const trimmedComment = comment.trim().slice(0, REVIEW_LIMITS.COMMENT_MAX);
    const clampedRating = Math.min(5, Math.max(1, Math.round(rating)));

    if (trimmedName.length < REVIEW_LIMITS.NAME_MIN) {
      setSubmitError(`Please enter your name (at least ${REVIEW_LIMITS.NAME_MIN} characters).`);
      return;
    }
    if (trimmedComment.length < REVIEW_LIMITS.COMMENT_MIN) {
      setSubmitError(`Please write a short review (at least ${REVIEW_LIMITS.COMMENT_MIN} characters).`);
      return;
    }
    if (!streetNames.includes(street)) {
      setSubmitError('Please select one of the covered streets.');
      return;
    }
    if (!serviceOptions.includes(service)) {
      setSubmitError('Please select which cleaning service you booked.');
      return;
    }

    const reviewId = generateReviewId();
    const docPath = `reviews/${reviewId}`;

    setSubmitting(true);
    try {
      const ownerHash = await computeActiveClientOwnerHash();
      await setDoc(doc(db, 'reviews', reviewId), {
        name: trimmedName,
        street,
        service,
        rating: clampedRating,
        comment: trimmedComment,
        allowComments,
        ...(ownerHash ? { ownerHash } : {}),
        createdAt: serverTimestamp(),
      });

      setReviews((prev) => [
        {
          id: reviewId,
          name: trimmedName,
          street,
          service,
          rating: clampedRating,
          comment: trimmedComment,
          allowComments,
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
      setName('');
      setComment('');
      setRating(5);
      setAllowComments(true);
      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError('Could not save your review. Please try again.');
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleReplyBox = (reviewId: string) => {
    setReplyError('');
    if (openReplyForId === reviewId) {
      setOpenReplyForId(null);
    } else {
      setOpenReplyForId(reviewId);
      setReplyBody('');
    }
  };

  const handlePostReply = async (e: FormEvent, rev: PublicReview) => {
    e.preventDefault();
    setReplyError('');
    if (!rev.allowComments) {
      setReplyError('Comments are turned off for this review.');
      return;
    }

    const trimmedAuthor = replyName.trim().slice(0, COMMENT_LIMITS.AUTHOR_MAX);
    const trimmedBody = replyBody.trim().slice(0, COMMENT_LIMITS.BODY_MAX);

    if (trimmedAuthor.length < COMMENT_LIMITS.AUTHOR_MIN) {
      setReplyError(`Please enter your name (at least ${COMMENT_LIMITS.AUTHOR_MIN} characters).`);
      return;
    }
    if (trimmedBody.length < COMMENT_LIMITS.BODY_MIN) {
      setReplyError(`Please enter a comment (at least ${COMMENT_LIMITS.BODY_MIN} characters).`);
      return;
    }

    const commentId = generateCommentId();
    const docPath = `reviews/${rev.id}/comments/${commentId}`;

    setReplySubmitting(true);
    try {
      await setDoc(doc(db, 'reviews', rev.id, 'comments', commentId), {
        authorName: trimmedAuthor,
        body: trimmedBody,
        status: 'public',
        createdAt: serverTimestamp(),
      });
      setCommentsByReview((prev) => ({
        ...prev,
        [rev.id]: [
          ...(prev[rev.id] || []),
          {
            id: commentId,
            authorName: trimmedAuthor,
            body: trimmedBody,
            createdAtMs: Date.now(),
          },
        ],
      }));
      setReplyName('');
      setReplyBody('');
      setOpenReplyForId(null);
    } catch (error) {
      setReplyError('Could not post your comment. Please try again.');
      handleFirestoreError(error, OperationType.CREATE, docPath);
    } finally {
      setReplySubmitting(false);
    }
  };

  return (
    <div className="text-slate-800 min-h-screen py-10 sm:py-14">
      <div className="max-w-5xl mx-auto px-5 sm:px-6 space-y-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
            <span>{siteContent.pageHeaders.reviewsKicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            {siteContent.pageHeaders.reviewsTitleStart}{' '}
            <span className="bg-gradient-to-r from-amber-500 via-pink-600 to-violet-600 bg-clip-text text-transparent">
              {siteContent.pageHeaders.reviewsTitleHighlight}
            </span>
          </h1>
          <p className="mt-2.5 text-base text-slate-600 leading-relaxed">
            {siteContent.pageHeaders.reviewsSubtitle}
          </p>
        </motion.div>

        {/* Top Loyal Clients Leaderboard */}
        <TopLoyalClientsLeaderboard onNavigate={onNavigate} />

        {/* Recharts Customer Sentiment & Satisfaction Trend Analysis */}
        <div className="mb-10">
          <ReviewSentimentChart reviews={reviews} streetNames={streetNames} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Leave a Review Form */}
          <motion.section
            whileHover={{ y: -3 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="relative overflow-hidden lg:col-span-5 bg-gradient-to-br from-white via-amber-50/45 to-pink-50/45 backdrop-blur-sm border-2 border-amber-300 rounded-3xl p-6 sm:p-7 shadow-[0_8px_0_0_rgba(245,158,11,0.16)]"
          >
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 via-pink-500 to-violet-500 animate-gradient-flow"
            />
            <div className="flex items-center gap-2.5 pb-4 pt-1 border-b border-amber-100">
              <MessageSquarePlus className="w-5 h-5 text-pink-600 shrink-0 animate-gentle-bob" />
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {siteContent.pageHeaders.reviewsFormTitle}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="review-name" className="block text-sm font-bold text-slate-800">
                  Your name
                </label>
                <input
                  id="review-name"
                  type="text"
                  minLength={REVIEW_LIMITS.NAME_MIN}
                  maxLength={REVIEW_LIMITS.NAME_MAX}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm text-slate-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="review-street" className="block text-sm font-bold text-slate-800">
                  Your street
                </label>
                <select
                  id="review-street"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm text-slate-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                >
                  {siteContent.streets.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="review-service" className="block text-sm font-bold text-slate-800">
                  Which clean did you book?
                </label>
                <select
                  id="review-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm text-slate-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-bold text-slate-800">
                  Star rating
                </span>
                <div className="mt-2 flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((value, sIdx) => {
                    const active = value <= rating;
                    return (
                      <motion.button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} star${value > 1 ? 's' : ''}`}
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: active ? 1.05 : 1 }}
                        whileHover={{ scale: 1.3, rotate: -12 }}
                        whileTap={{ scale: 0.84, rotate: 12 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 14, delay: sIdx * 0.03 }}
                        onClick={() => setRating(value)}
                        className="p-1.5 rounded-xl hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            active
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      </motion.button>
                    );
                  })}
                  <span className="ml-2 text-xs font-mono font-bold text-slate-600 tabular-nums">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="review-comment" className="block text-sm font-bold text-slate-800">
                    Your review
                  </label>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {comment.length}/{REVIEW_LIMITS.COMMENT_MAX}
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  rows={4}
                  minLength={REVIEW_LIMITS.COMMENT_MIN}
                  maxLength={REVIEW_LIMITS.COMMENT_MAX}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How did your car interior look and smell afterwards?"
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 text-sm text-slate-900 bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  required
                />
              </div>

              {/* Reviewer's choice: Comments On vs Off */}
              <div>
                <span className="block text-sm font-bold text-slate-800">
                  Allow comments on your review?
                </span>
                <p className="text-xs text-slate-500 mt-0.5">
                  Choose whether other visitors can post replies below your review.
                </p>
                <div
                  className="mt-2 grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200"
                  role="radiogroup"
                  aria-label="Allow comments on your review"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={allowComments}
                    onClick={() => setAllowComments(true)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      allowComments
                        ? 'bg-white text-blue-700 border border-sky-300 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Comments On</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={!allowComments}
                    onClick={() => setAllowComments(false)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      !allowComments
                        ? 'bg-white text-slate-900 border border-slate-300 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <MessageSquareOff className="w-4 h-4 shrink-0" />
                    <span>Comments Off</span>
                  </button>
                </div>
              </div>

              {submitError && (
                <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800" role="alert">
                  {submitError}
                </p>
              )}

              {submitSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                  className="p-3 rounded-xl bg-emerald-50 border-2 border-emerald-300 flex items-center gap-2 text-xs font-bold text-emerald-800"
                  role="status"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Woohoo! Your review is now live for everyone to see!</span>
                </motion.div>
              )}

              <motion.button
                type="submit"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96 }}
                disabled={submitting}
                className="btn-shimmer w-full py-3.5 px-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:bg-blue-400 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer shadow-[0_4px_0_0_rgba(30,58,138,0.28)]"
              >
                {submitting ? 'Posting review...' : siteContent.pageHeaders.reviewsSubmitButton}
              </motion.button>
            </form>
          </motion.section>

          {/* Public Reviews List */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-baseline justify-between gap-4 px-1">
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                {siteContent.pageHeaders.reviewsListTitle}
              </h2>
              <span className="text-xs font-mono font-bold text-slate-500 tabular-nums">
                {sortedReviews.length} {sortedReviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            {loading ? (
              <div className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-3xl p-8 text-sm text-slate-500 shadow-[0_6px_0_0_rgba(14,165,233,0.12)]">
                Loading reviews...
              </div>
            ) : loadError ? (
              <div className="bg-white/95 backdrop-blur-sm border-2 border-red-200 rounded-3xl p-8 space-y-3 shadow-sm">
                <p className="text-sm text-red-700 font-medium">{loadError}</p>
              </div>
            ) : sortedReviews.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-3xl p-8 text-center space-y-2 shadow-[0_6px_0_0_rgba(14,165,233,0.12)]"
              >
                <p className="font-display text-lg font-extrabold text-slate-900">
                  No reviews posted yet
                </p>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  If Bailey has cleaned your car on {streetNames.join(', ')}, share the first review on the left!
                </p>
              </motion.div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {sortedReviews.map((rev, idx) => {
                    const revComments = commentsByReview[rev.id] || [];
                    const isReplyOpen = openReplyForId === rev.id;

                    return (
                      <motion.article
                        key={rev.id}
                        layout
                        initial={{ opacity: 0, y: 16, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        whileHover={{ y: -3 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22, delay: idx * 0.04 }}
                        className="bg-white/95 backdrop-blur-sm border-2 border-sky-200 rounded-3xl p-6 space-y-3 shadow-[0_6px_0_0_rgba(14,165,233,0.14)]"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-1" aria-label={`${rev.rating} out of 5 stars`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < rev.rating
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                          “{rev.comment}”
                        </p>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">{rev.name}</span>
                            <span aria-hidden="true">·</span>
                            <span>{rev.street}</span>
                            <span aria-hidden="true">·</span>
                            <span>{rev.service}</span>
                          </div>

                          {rev.allowComments ? (
                            <button
                              type="button"
                              onClick={() => handleToggleReplyBox(rev.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 cursor-pointer py-1 px-2 rounded-lg hover:bg-sky-50 transition-colors whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {isReplyOpen
                                  ? 'Close comment box'
                                  : revComments.length > 0
                                    ? `Add comment (${revComments.length})`
                                    : 'Add comment'}
                              </span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
                              <MessageSquareOff className="w-3.5 h-3.5 shrink-0" />
                              <span>{siteContent.pageHeaders.reviewsNoCommentsText}</span>
                            </span>
                          )}
                        </div>

                        {/* Comments Thread & Inline Reply Form (only when reviewer kept comments on) */}
                        {rev.allowComments && (revComments.length > 0 || isReplyOpen) && (
                          <div className="pt-3 border-t border-slate-100 space-y-3">
                            {revComments.length > 0 && (
                              <ul className="space-y-2.5">
                                {revComments.map((cmt) => (
                                  <li
                                    key={cmt.id}
                                    className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-4 py-2.5 text-sm"
                                  >
                                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                                      <span className="font-bold text-slate-900">
                                        {cmt.authorName}
                                      </span>
                                    </div>
                                    <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                                      {cmt.body}
                                    </p>
                                  </li>
                                ))}
                              </ul>
                            )}

                            <AnimatePresence initial={false}>
                              {isReplyOpen && (
                                <motion.form
                                  initial={{ opacity: 0, y: -6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: -6 }}
                                  transition={{ duration: 0.18 }}
                                  onSubmit={(e) => handlePostReply(e, rev)}
                                  className="bg-sky-50/70 border border-sky-200 rounded-2xl p-3.5 space-y-2.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-slate-800">
                                      Leave a comment on {rev.name}’s review
                                    </span>
                                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                                      {replyBody.length}/{COMMENT_LIMITS.BODY_MAX}
                                    </span>
                                  </div>

                                  <input
                                    type="text"
                                    minLength={COMMENT_LIMITS.AUTHOR_MIN}
                                    maxLength={COMMENT_LIMITS.AUTHOR_MAX}
                                    value={replyName}
                                    onChange={(e) => setReplyName(e.target.value)}
                                    placeholder="Your name"
                                    aria-label="Your name"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-white focus:border-blue-600 focus:outline-none"
                                    required
                                  />

                                  <textarea
                                    rows={2}
                                    minLength={COMMENT_LIMITS.BODY_MIN}
                                    maxLength={COMMENT_LIMITS.BODY_MAX}
                                    value={replyBody}
                                    onChange={(e) => setReplyBody(e.target.value)}
                                    placeholder="Write a reply..."
                                    aria-label="Write a reply"
                                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-white focus:border-blue-600 focus:outline-none"
                                    required
                                  />

                                  {replyError && (
                                    <p className="text-xs font-medium text-red-700" role="alert">
                                      {replyError}
                                    </p>
                                  )}

                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setOpenReplyForId(null)}
                                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="submit"
                                      disabled={replySubmitting}
                                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold transition-colors cursor-pointer"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                      <span>{replySubmitting ? 'Posting...' : 'Post Comment'}</span>
                                    </button>
                                  </div>
                                </motion.form>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
