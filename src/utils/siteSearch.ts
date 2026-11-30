import { PageId } from '../data/baileyData';
import { SiteContent } from './siteContent';

export interface SearchEntry {
  id: string;
  page: PageId;
  pageLabel: string;
  category: string;
  title: string;
  description: string;
  keywords: string[];
  priority: number;
}

export interface SearchResultItem {
  entry: SearchEntry;
  score: number;
  matchType: 'exact' | 'synonym' | 'fuzzy' | 'fallback';
  matchedHint?: string;
}

export interface SiteSearchOutput {
  status: 'empty' | 'matched' | 'inferred';
  query: string;
  inferredPhrase?: string;
  guessReason?: string;
  results: SearchResultItem[];
  quickSuggestions: string[];
}

interface IntentRule {
  triggers: string[];
  targetIds: string[];
  inferredPhrase: string;
  reason: string;
  isUnsupportedService?: boolean;
}

const QUICK_SUGGESTIONS: string[] = [
  '£15 Deep Clean',
  'Stains on seats',
  'Eligible streets',
  'Weather',
  '5-seat limit',
  'Cancel booking',
];

const INTENT_RULES: IntentRule[] = [
  {
    triggers: [
      'stain',
      'stains',
      'spill',
      'spilled',
      'coffee',
      'tea',
      'mud',
      'muddy',
      'sick',
      'vomit',
      'smell',
      'odour',
      'odor',
      'stink',
      'pet',
      'dog',
      'cat',
      'fur',
      'hair',
      'shampoo',
      'extract',
      'deep',
      '180',
      '3 hour',
      '3hr',
      'ten',
      'tenner',
      '£10',
      '10 pound',
      'fifteen',
      '£15',
      '15 pound',
      'best',
      'filthy',
      'dirty',
      'messy',
      'gross',
    ],
    targetIds: ['pkg-180', 'zone-seats', 'zone-mats', 'page-quiz'],
    inferredPhrase: '180 Minute Deep Clean (£15) & stain removal',
    reason: 'Sounds like you want deep stain, hair, or smell removal.',
  },
  {
    triggers: [
      'quick',
      'light',
      'basic',
      'cheap',
      'budget',
      '120',
      '2 hour',
      '2hr',
      'ten',
      '£10',
      '10 pound',
      'tidy',
      'freshen',
    ],
    targetIds: ['pkg-120', 'page-services', 'page-quiz'],
    inferredPhrase: '120 Minute Basic Light Clean (£10)',
    reason: 'Sounds like you are looking for our quick £10 tidy-up option.',
  },
  {
    triggers: [
      'cost',
      'price',
      'prices',
      'pricing',
      'how much',
      'money',
      'fee',
      'charge',
      'cash',
      'pay',
      'payment',
      'monzo',
      'monzo.me',
      'payment link',
      'refund',
    ],
    targetIds: ['page-services', 'pkg-120', 'pkg-180', 'faq-cancellation-policy'],
    inferredPhrase: 'Prices (£10 or £15 via Monzo.me)',
    reason: 'Looking for pricing or how to pay via Bailey’s Monzo.me link when booking.',
  },
  {
    triggers: [
      '7 seater',
      '7-seater',
      'seven seater',
      '6 seater',
      '6-seater',
      'six seater',
      'mpv',
      'van',
      'minibus',
      'pickup',
      'truck',
      'suv',
      'hatchback',
      'saloon',
      'sedan',
      'estate',
      'corsa',
      'fiesta',
      'golf',
      'polo',
      'focus',
      'qashqai',
      'zafira',
      'touran',
      'tesla',
      'car type',
      'vehicle',
      'allowed',
      'too big',
      'seat count',
    ],
    targetIds: ['page-car-type', 'faq-max-seats'],
    inferredPhrase: 'Check Your Car Type (5 seats maximum)',
    reason: 'Checking whether your car model fits our 5-seat maximum rule.',
  },
  {
    triggers: [
      'weather',
      'rain',
      'raining',
      'forecast',
      'sun',
      'sunny',
      'wind',
      'windy',
      'storm',
      'snow',
      'cold',
      'wet',
      'temperature',
      'temp',
      'dry',
      'outside',
    ],
    targetIds: ['page-weather', 'page-book'],
    inferredPhrase: 'Current Weather in Urpeth / Ouston',
    reason: 'Checking live local weather before booking an outdoor clean.',
  },
  {
    triggers: [
      'book',
      'booking',
      'reserve',
      'appointment',
      'slot',
      'slots',
      'time',
      'times',
      'date',
      'dates',
      'calendar',
      'available',
      'availability',
      'holiday',
      'holidays',
      'summer',
      'easter',
      'when',
    ],
    targetIds: ['page-book', 'page-quiz', 'page-rules'],
    inferredPhrase: 'Book a Clean & Available Time Slots',
    reason: 'Ready to check available dates or reserve a cleaning slot.',
  },
  {
    triggers: [
      'cancel',
      'cancelled',
      'reschedule',
      'change slot',
      'move booking',
      'my booking',
      'pass',
      'booking pass',
      'login',
      'log in',
      'sign in',
      'account',
      'client',
      'manage',
    ],
    targetIds: ['page-client-login', 'page-manage-booking', 'faq-cancellation-policy'],
    inferredPhrase: 'Client Log In & Cancellation Policy',
    reason: 'Looking to view, manage, or cancel an existing booking.',
  },
  {
    triggers: [
      'where',
      'street',
      'streets',
      'road',
      'close',
      'area',
      'postcode',
      'dh2',
      'urpeth',
      'ouston',
      'chester',
      'pelton',
      'birtley',
      'address',
      'map',
      'location',
      'distance',
      'abbotside',
      'walden',
      'leyburn',
      'trolley',
    ],
    targetIds: ['page-rules', 'street-abbotside', 'street-walden', 'street-leyburn', 'faq-selected-streets'],
    inferredPhrase: 'Service Area & Eligible Streets (DH2)',
    reason: 'Checking which streets in Urpeth Grange / Ouston Bailey covers.',
  },
  {
    triggers: [
      'rule',
      'rules',
      'plug',
      'socket',
      'electric',
      'electricity',
      'power',
      'extension',
      'cord',
      'cable',
      'wire',
      'key',
      'keys',
      'driveway',
      'park',
      'handbrake',
      'home',
      'adult',
      'parent',
      'rubbish',
      'trash',
      'clutter',
      'belongings',
      'child seat',
      'booster',
    ],
    targetIds: ['page-rules', 'rule-05', 'rule-06', 'rule-04', 'rule-01'],
    inferredPhrase: 'House Rules & What to Prepare',
    reason: 'Looking for what you need ready at home before Bailey arrives.',
  },
  {
    triggers: [
      'quiz',
      'test',
      'assess',
      'assessment',
      'recommend',
      'recommendation',
      'choose',
      'decide',
      'which one',
      'not sure',
      'unsure',
      'help me',
    ],
    targetIds: ['page-quiz', 'page-services'],
    inferredPhrase: 'Self-Assessment Clean Quiz',
    reason: 'Unsure whether to pick the £10 Basic or £15 Deep Clean.',
  },
  {
    triggers: [
      'loud',
      'noise',
      'noisy',
      'decibel',
      'db',
      'quiet',
      'hoover',
      'vacuum',
      'sound',
      'purdy',
      'figg',
      'spray',
      'product',
      'chemical',
      'safe',
    ],
    targetIds: ['faq-hoover-volume', 'zone-dashboard', 'page-faq'],
    inferredPhrase: 'Hoover Noise Level & Cleaning Products',
    reason: 'Asking about vacuum loudness (56–75 dB) or safe cleaning sprays.',
  },
  {
    triggers: [
      'contact',
      'phone',
      'call',
      'text',
      'sms',
      'message',
      'telegram',
      'email',
      'gmail',
      'reach',
      'bailey',
      'ask',
      'question',
    ],
    targetIds: ['contact-bailey', 'page-faq', 'page-home'],
    inferredPhrase: 'Contact Bailey & Frequently Asked Questions',
    reason: 'Looking for Bailey’s phone number, email, or Telegram.',
  },
  {
    triggers: [
      'photo',
      'photos',
      'picture',
      'pictures',
      'pic',
      'pics',
      'image',
      'images',
      'before',
      'after',
      'gallery',
      'examples',
      'work',
      'results',
    ],
    targetIds: ['page-gallery', 'page-reviews'],
    inferredPhrase: 'Before & After Photos',
    reason: 'Looking for photos and results of Bailey’s interior cleans.',
  },
  {
    triggers: [
      'review',
      'reviews',
      'rating',
      'ratings',
      'stars',
      'feedback',
      'testimonial',
      'testimonials',
      'trust',
    ],
    targetIds: ['page-reviews', 'page-gallery'],
    inferredPhrase: 'Client Reviews',
    reason: 'Checking verified reviews or leaving feedback.',
  },
  {
    triggers: [
      'code',
      'source',
      'github',
      'html',
      'react',
      'typescript',
      'website code',
      'how made',
      'made with',
      'website made with',
      'framework',
      'frameworks',
      'website builder',
      'domain',
      'url',
      'ai company',
      'built',
      'created',
      'who made',
      'how was',
      'google ai',
      'ai tool',
      'ai tools',
    ],
    targetIds: ['page-website-made-with', 'page-website-code'],
    inferredPhrase: 'Website Made With (Hand-Coding & Frameworks)',
    reason: 'Looking for how the website was coded and where the domain & URL come from.',
  },
  {
    triggers: [
      'legal',
      'terms',
      'privacy',
      'policy',
      'consent',
      'parent',
      'age',
      '12',
      'liability',
      'damage',
    ],
    targetIds: ['page-legal', 'page-rules'],
    inferredPhrase: 'Legal Notice, Terms & Parental Consent',
    reason: 'Looking for terms, safety rules, or legal notice.',
  },
  {
    triggers: [
      'owner',
      'admin',
      'dashboard',
      'staff',
      'edit site',
      'schedule editor',
    ],
    targetIds: ['page-owner-login'],
    inferredPhrase: 'Owner Log In (Bailey Only)',
    reason: 'Looking for the owner schedule and booking dashboard.',
  },
  {
    triggers: [
      'why choose',
      'why bailey',
      'valet',
      'valeter',
      'valeting',
      'competitor',
      'competitors',
      'local valet',
      'cheaper',
      'worth it',
      'hand car wash',
      'dealership',
      'difference',
      'better',
      'concept auto detailing',
      'concept auto',
      'dmvalets',
      'dm valets',
      'just car care',
      'stanley hand car wash',
      'pelton hand car wash',
      'stanley',
      'pelton',
    ],
    targetIds: ['page-why-choose-me', 'page-services', 'pkg-180'],
    inferredPhrase: 'Why Choose Me — Bailey vs Concept Auto, DMValets, Just Car Care, Stanley & Pelton',
    reason: 'Comparing Bailey (£10–£15 for 2–3 hrs) against Concept Auto Detailing, DMValets, Just Car Care LTD, Stanley & Pelton Hand Car Wash.',
  },
  // Things people commonly search for that Bailey does NOT offer -> redirect cleanly to closest real thing
  {
    triggers: [
      'exterior',
      'outside wash',
      'car wash',
      'wax',
      'polish',
      'ceramic',
      'tyre',
      'tyres',
      'tire',
      'tires',
      'wheel',
      'wheels',
      'alloy',
      'alloys',
      'engine',
      'bonnet',
      'paint',
      'scratch',
      'dent',
      'mot',
      'oil',
      'mechanic',
      'headlight',
      'window outside',
      'pressure wash',
      'jet wash',
      'foam',
      'snow foam',
    ],
    targetIds: ['page-services', 'pkg-180', 'page-quiz', 'page-car-type'],
    inferredPhrase: 'Interior-Only Cleaning Services (£10 / £15)',
    reason:
      'Bailey only cleans car interiors (no exterior washing, wax, tyres, or mechanical work) — here is what we do clean:',
    isUnsupportedService: true,
  },
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9£\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(input: string): string[] {
  const cleaned = normalizeText(input);
  if (!cleaned) return [];
  return cleaned.split(' ').filter((w) => w.length > 0);
}

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) for catching
 * single-character typos, transpositions ("wether", "boking", "seets"), and insertions.
 */
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function bigramSimilarity(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const getBigrams = (s: string) => {
    const map = new Map<string, number>();
    for (let i = 0; i < s.length - 1; i++) {
      const bg = s.slice(i, i + 2);
      map.set(bg, (map.get(bg) || 0) + 1);
    }
    return map;
  };
  const mapA = getBigrams(a);
  const mapB = getBigrams(b);
  let intersection = 0;
  for (const [bg, countA] of mapA.entries()) {
    const countB = mapB.get(bg) || 0;
    intersection += Math.min(countA, countB);
  }
  return (2 * intersection) / (a.length - 1 + (b.length - 1));
}

function fuzzyWordScore(queryWord: string, targetWord: string): number {
  if (!queryWord || !targetWord) return 0;
  if (queryWord === targetWord) return 1;
  if (targetWord.startsWith(queryWord) && queryWord.length >= 2) {
    return 0.92;
  }
  if (queryWord.startsWith(targetWord) && targetWord.length >= 3) {
    return 0.85;
  }
  if (targetWord.includes(queryWord) && queryWord.length >= 3) {
    return 0.8;
  }

  const maxLen = Math.max(queryWord.length, targetWord.length);
  if (Math.abs(queryWord.length - targetWord.length) > 3 && maxLen < 7) {
    return bigramSimilarity(queryWord, targetWord) * 0.55;
  }

  const dist = damerauLevenshtein(queryWord, targetWord);
  const maxAllowed = maxLen <= 4 ? 1 : maxLen <= 7 ? 2 : 3;
  if (dist <= maxAllowed) {
    return Math.max(0.56, 1 - dist / maxLen);
  }

  const bg = bigramSimilarity(queryWord, targetWord);
  return bg >= 0.45 ? bg * 0.72 : 0;
}

export function buildSearchIndex(siteContent: SiteContent): SearchEntry[] {
  const entries: SearchEntry[] = [
    {
      id: 'page-home',
      page: 'home',
      pageLabel: 'Home',
      category: 'Page',
      title: `${siteContent.brandName} — Home & Overview`,
      description: `${siteContent.heroHeadlineStart} ${siteContent.heroHeadlineHighlight} ${siteContent.heroHeadlineEnd} ${siteContent.heroIntro1}`,
      keywords: [
        'home',
        'bailey',
        'urpeth',
        'ouston',
        'overview',
        'prices',
        '£10',
        '£15',
        '6 week holidays',
        'car interior cleaning',
      ],
      priority: 8,
    },
    {
      id: 'page-services',
      page: 'services',
      pageLabel: 'What I Clean',
      category: 'Services & Prices',
      title: 'What I Clean & Full Price Guide (£10 & £15)',
      description:
        'Compare the 120-Minute Basic Light Clean (£10) vs 180-Minute Full Deep Clean (£15), plus all 8 interior zones cleaned.',
      keywords: [
        'services',
        'prices',
        'cost',
        '£10',
        '£15',
        'interior',
        'what i clean',
        'compare',
        'zones',
        'electric seat cleaner',
        'purdy',
        'figg',
      ],
      priority: 10,
    },
    {
      id: 'page-why-choose-me',
      page: 'why-choose-me',
      pageLabel: 'Why Choose Me',
      category: 'Comparison',
      title: 'Why Choose Bailey vs Local Valet Services (£10–£15 vs £55–£85)',
      description:
        'See why Bailey beats typical mobile valeters, drive-in car washes, and detailers on price, 180-minute care, £0 deposits, and Purdy & Figg safety.',
      keywords: [
        'why choose me',
        'why choose bailey',
        'valet',
        'local valet',
        'comparison',
        'save money',
        'cheaper',
        'hand car wash',
        'dealership',
        'better',
        'concept auto detailing',
        'dmvalets',
        'just car care',
        'stanley hand car wash',
        'pelton hand car wash',
      ],
      priority: 9,
    },
    {
      id: 'page-book',
      page: 'book',
      pageLabel: 'Book a Clean',
      category: 'Booking',
      title: 'Book a Clean — Pick Your Date & Time Slot',
      description:
        'Choose your £10 or £15 interior clean, select Abbotside, Walden, or Leyburn Close, pick an open slot, and get your Booking Pass.',
      keywords: [
        'book',
        'booking',
        'reserve',
        'slot',
        'calendar',
        'schedule',
        'appointment',
        'time',
        'date',
        'availability',
      ],
      priority: 10,
    },
    {
      id: 'page-quiz',
      page: 'quiz',
      pageLabel: 'Clean Quiz',
      category: 'Interactive Tool',
      title: 'Self-Assessment Quiz — Find Your Ideal Clean (£10 vs £15)',
      description:
        'Answer 6 quick questions about stains, pet hair, mats, and dust to find out if you need the £10 Light Clean or £15 Deep Clean.',
      keywords: [
        'quiz',
        'self assessment',
        'recommend',
        'which clean',
        'compare',
        'help me choose',
        'score',
      ],
      priority: 9,
    },
    {
      id: 'page-car-type',
      page: 'car-type',
      pageLabel: 'Car Type',
      category: 'Interactive Tool',
      title: 'Check Your Car Type (5-Seat Maximum Rule)',
      description:
        'Check if your car is eligible. Hatchbacks, saloons, estates, and 5-seat SUVs are welcome; no 6-seaters, 7-seaters, MPVs, or vans.',
      keywords: [
        'car type',
        'eligible',
        '5 seats',
        '7 seater',
        '6 seater',
        'mpv',
        'van',
        'suv',
        'hatchback',
        'saloon',
        'vehicle',
      ],
      priority: 9,
    },
    {
      id: 'page-weather',
      page: 'weather',
      pageLabel: 'Weather',
      category: 'Local Forecast',
      title: 'Current Weather in Urpeth Grange & Ouston',
      description:
        'Live temperature, rain chance, wind speed, and cleaning suitability check for outdoor driveway interior cleans.',
      keywords: [
        'weather',
        'rain',
        'forecast',
        'temperature',
        'wind',
        'ouston',
        'urpeth',
        'sunny',
      ],
      priority: 8,
    },
    {
      id: 'page-rules',
      page: 'rules',
      pageLabel: 'Rules',
      category: 'Rules & Area',
      title: 'House Rules & Covered Streets Map (DH2)',
      description:
        'The 6 must-read rules before Bailey arrives plus map of Abbotside Close, Walden Close, and Leyburn Close.',
      keywords: [
        'rules',
        'map',
        'streets',
        'area',
        'dh2',
        'extension cord',
        'keys',
        'handbrake',
        'driveway',
        'trolley',
      ],
      priority: 9,
    },
    {
      id: 'page-faq',
      page: 'faq',
      pageLabel: 'FAQs',
      category: 'Questions',
      title: 'Frequently Asked Questions (FAQs)',
      description:
        'Answers on cancellation, hoover volume (56–75 dB), selected Urpeth streets, 5-seat limit, and what happens after booking.',
      keywords: [
        'faq',
        'faqs',
        'questions',
        'answers',
        'hoover',
        'noise',
        'decibels',
        'cancel',
        'streets',
      ],
      priority: 8,
    },
    {
      id: 'page-gallery',
      page: 'gallery',
      pageLabel: 'Before & After Photos',
      category: 'Photos',
      title: 'Before & After Interior Cleaning Photos',
      description:
        'Real interior before-and-after photos from Bailey’s cleans as bookings are completed.',
      keywords: ['photos', 'gallery', 'before', 'after', 'pictures', 'images'],
      priority: 6,
    },
    {
      id: 'page-reviews',
      page: 'reviews',
      pageLabel: 'Reviews',
      category: 'Reviews',
      title: 'Client Reviews & Top Loyal Clients Leaderboard',
      description:
        'Read verified client reviews from neighbours in Urpeth Grange, view the Top Loyal Clients leaderboard, or leave a review after your clean.',
      keywords: ['reviews', 'rating', 'stars', 'feedback', 'testimonials', 'leaderboard', 'top loyal clients', 'loyalty ranking'],
      priority: 7,
    },
    {
      id: 'page-client-login',
      page: 'client-login',
      pageLabel: 'Client Log In',
      category: 'Booking Account',
      title: 'Client Log In — Bookings & Top Loyal Clients Leaderboard',
      description:
        'Sign in with your booking email and phone to manage bookings, view your loyalty rank on the Top Loyal Clients leaderboard, edit car notes, or cancel.',
      keywords: [
        'client login',
        'log in',
        'my booking',
        'cancel',
        'booking pass',
        'reschedule',
        'account',
        'leaderboard',
        'top loyal clients',
        'loyalty rank',
      ],
      priority: 8,
    },
    {
      id: 'page-manage-booking',
      page: 'manage-booking',
      pageLabel: 'Manage Booking',
      category: 'Booking Account',
      title: 'Manage or Cancel Booking via Link',
      description:
        'Look up and cancel a confirmed booking using your booking ID and cancellation link.',
      keywords: ['manage booking', 'cancel link', 'cancel booking'],
      priority: 5,
    },
    {
      id: 'page-owner-login',
      page: 'owner-login',
      pageLabel: 'Owner Log In',
      category: 'Admin',
      title: 'Owner Log In (Bailey’s Schedule & Site Editor)',
      description:
        'Private dashboard for Bailey to set holiday dates, manage bookings, and edit website text.',
      keywords: ['owner', 'admin', 'bailey login', 'dashboard'],
      priority: 4,
    },
    {
      id: 'page-legal',
      page: 'legal',
      pageLabel: 'Legal',
      category: 'Terms & Safety',
      title: 'Legal Notice, Safety & Online Payment Policy',
      description:
        'Important responsibility notice, 12-year-old local service disclaimer, handbrake safety, in-app card and bank transfer payment, and non-refundable cancellation terms.',
      keywords: ['legal', 'terms', 'policy', 'privacy', 'disclaimer', 'consent', 'card', 'bank transfer', 'refund'],
      priority: 5,
    },
    {
      id: 'page-website-code',
      page: 'website-code',
      pageLabel: 'Website Code',
      category: 'Source Code',
      title: 'Website Code Viewer',
      description:
        'Browse the React, TypeScript, and Express source files that power this website.',
      keywords: ['website code', 'source code', 'react', 'typescript', 'files'],
      priority: 4,
    },
    {
      id: 'page-website-made-with',
      page: 'website-made-with',
      pageLabel: 'Website Made With',
      category: 'Tech Stack & Domain',
      title: 'Website Made With — Hand-Coding & Frameworks (No Website Builder)',
      description:
        'Built from scratch with React, TypeScript, Tailwind CSS, Express, and Firebase Firestore (zero website builder tools used), with the domain name and URL from an AI company.',
      keywords: [
        'website made with',
        'hand coding',
        'frameworks',
        'no website builder',
        'domain',
        'url',
        'ai company',
        'react',
        'typescript',
        'tailwind',
        'express',
        'firebase',
      ],
      priority: 5,
    },
    {
      id: 'contact-bailey',
      page: 'home',
      pageLabel: 'Home (Contact)',
      category: 'Contact Details',
      title: `Contact Bailey — Email & Telegram`,
      description: `Email ${siteContent.contact.email} or message ${siteContent.contact.telegramHandle} on Telegram.`,
      keywords: [
        'contact',
        'email',
        'telegram',
        siteContent.contact.email,
        siteContent.contact.telegramHandle,
      ],
      priority: 8,
    },
  ];

  for (const pkg of siteContent.packages) {
    entries.push({
      id: `pkg-${pkg.id}`,
      page: 'services',
      pageLabel: 'What I Clean',
      category: 'Service Package',
      title: `${pkg.name} — £${pkg.priceGBP} (${pkg.tierLabel})`,
      description: pkg.summary,
      keywords: [
        pkg.id,
        `£${pkg.priceGBP}`,
        `${pkg.durationMinutes} min`,
        pkg.shortTitle,
        pkg.electricSeatCleaner ? 'electric seat cleaner deep stain' : 'basic light quick',
        ...pkg.highlights,
      ],
      priority: pkg.id === '180' ? 10 : 9,
    });
  }

  for (const zone of siteContent.interiorZones) {
    entries.push({
      id: `zone-${zone.id}`,
      page: 'services',
      pageLabel: 'What I Clean',
      category: 'Interior Zone',
      title: `${zone.name} Cleaning`,
      description: `180 min (£15): ${zone.clean180} (${zone.careNote})`,
      keywords: [zone.name, zone.clean120, zone.clean180, zone.careNote],
      priority: 7,
    });
  }

  for (const rule of siteContent.houseRules) {
    entries.push({
      id: `rule-${rule.number}`,
      page: 'rules',
      pageLabel: 'Rules',
      category: `Rule ${rule.number}`,
      title: `Rule ${rule.number}: ${rule.title}`,
      description: rule.detail,
      keywords: [rule.title, rule.detail, rule.shortConsent],
      priority: 7,
    });
  }

  for (const street of siteContent.streets) {
    entries.push({
      id: `street-${street.id}`,
      page: 'rules',
      pageLabel: 'Rules & Map',
      category: 'Eligible Street',
      title: `${street.name} (${street.postcodeArea})`,
      description: `${street.description} — Covered by Bailey’s on-foot trolley route.`,
      keywords: [street.name, street.shortName, street.postcodeArea, street.estate, 'urpeth', 'ouston'],
      priority: 8,
    });
  }

  for (const faq of siteContent.faqs) {
    entries.push({
      id: `faq-${faq.id}`,
      page: 'faq',
      pageLabel: 'FAQs',
      category: 'FAQ',
      title: faq.question,
      description: faq.answer,
      keywords: [faq.question, faq.answer],
      priority: 7,
    });
  }

  return entries;
}

export function searchSite(rawQuery: string, siteContent: SiteContent): SiteSearchOutput {
  const query = rawQuery.trim();
  const entries = buildSearchIndex(siteContent);

  if (!query) {
    return {
      status: 'empty',
      query: '',
      results: [],
      quickSuggestions: QUICK_SUGGESTIONS,
    };
  }

  const normalizedQuery = normalizeText(query);
  const queryTokens = tokenize(query);

  // 1. Direct exact / prefix / token scoring across all entries
  const directScored = new Map<
    string,
    { entry: SearchEntry; score: number; exactHits: number }
  >();

  for (const entry of entries) {
    const titleNorm = normalizeText(entry.title);
    const descNorm = normalizeText(entry.description);
    const catNorm = normalizeText(entry.category);
    const keywordsNorm = normalizeText(entry.keywords.join(' '));
    const wordPool = Array.from(
      new Set([
        ...tokenize(entry.title),
        ...tokenize(entry.category),
        ...tokenize(entry.keywords.join(' ')),
      ]),
    );

    let score = 0;
    let exactHits = 0;

    if (titleNorm === normalizedQuery) {
      score += 120;
      exactHits += 2;
    } else if (titleNorm.includes(normalizedQuery) && normalizedQuery.length >= 2) {
      score += 75;
      exactHits += 1;
    } else if (keywordsNorm.includes(normalizedQuery) && normalizedQuery.length >= 3) {
      score += 55;
      exactHits += 1;
    } else if (descNorm.includes(normalizedQuery) && normalizedQuery.length >= 3) {
      score += 36;
      exactHits += 1;
    }

    for (const token of queryTokens) {
      if (token.length < 2 && !/^\d+$/.test(token)) continue;
      let tokenMatched = false;

      if (titleNorm.split(' ').some((w) => w === token)) {
        score += 38;
        tokenMatched = true;
      } else if (titleNorm.split(' ').some((w) => w.startsWith(token))) {
        score += 28;
        tokenMatched = true;
      } else if (catNorm.includes(token)) {
        score += 24;
        tokenMatched = true;
      } else if (wordPool.some((w) => w === token || (token.length >= 3 && w.startsWith(token)))) {
        score += 22;
        tokenMatched = true;
      } else if (descNorm.includes(token) && token.length >= 3) {
        score += 14;
        tokenMatched = true;
      }

      if (tokenMatched) exactHits += 1;
    }

    if (score > 0 && exactHits > 0) {
      directScored.set(entry.id, {
        entry,
        score: score + entry.priority * 0.5,
        exactHits,
      });
    }
  }

  // Strong direct match found
  const directResults = Array.from(directScored.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  if (directResults.length > 0 && directResults[0].score >= 30) {
    return {
      status: 'matched',
      query,
      results: directResults.map((item) => ({
        entry: item.entry,
        score: item.score,
        matchType: 'exact',
      })),
      quickSuggestions: QUICK_SUGGESTIONS,
    };
  }

  // 2. Intent / Synonym & Unsupported-Service Matching ("What we think you meant")
  let bestIntent: { rule: IntentRule; score: number; matchedTrigger: string } | null = null;

  for (const rule of INTENT_RULES) {
    let ruleScore = 0;
    let matchedTrigger = '';

    for (const trigger of rule.triggers) {
      const trigNorm = normalizeText(trigger);
      if (normalizedQuery === trigNorm) {
        ruleScore += 100;
        matchedTrigger = trigger;
      } else if (normalizedQuery.includes(trigNorm) && trigNorm.length >= 3) {
        ruleScore += 70;
        if (!matchedTrigger) matchedTrigger = trigger;
      } else {
        for (const qt of queryTokens) {
          const trigWords = trigNorm.split(' ');
          for (const tw of trigWords) {
            const sim = fuzzyWordScore(qt, tw);
            if (sim >= 0.72) {
              const pts = Math.round(sim * 60);
              if (pts > ruleScore) {
                ruleScore = pts;
                matchedTrigger = trigger;
              }
            }
          }
        }
      }
    }

    if (ruleScore > 0 && (!bestIntent || ruleScore > bestIntent.score)) {
      bestIntent = { rule, score: ruleScore, matchedTrigger };
    }
  }

  // 3. Fuzzy typo matching across all index entries
  const fuzzyCandidates: {
    entry: SearchEntry;
    score: number;
    bestWord?: string;
  }[] = [];

  for (const entry of entries) {
    const wordPool = Array.from(
      new Set([
        ...tokenize(entry.title),
        ...tokenize(entry.category),
        ...tokenize(entry.keywords.join(' ')),
      ]),
    ).filter((w) => w.length >= 3);

    let totalFuzzy = 0;
    let bestWord = '';
    let bestWordScore = 0;

    for (const qt of queryTokens) {
      if (qt.length < 2) continue;
      let tokenBest = 0;
      let tokenWord = '';

      for (const tw of wordPool) {
        const sim = fuzzyWordScore(qt, tw);
        if (sim > tokenBest) {
          tokenBest = sim;
          tokenWord = tw;
        }
      }

      if (tokenBest >= 0.56) {
        totalFuzzy += tokenBest * 55;
        if (tokenBest > bestWordScore) {
          bestWordScore = tokenBest;
          bestWord = tokenWord;
        }
      }
    }

    // Whole-query bigram fallback against entry title
    const titleBigram = bigramSimilarity(normalizedQuery, normalizeText(entry.title));
    if (titleBigram >= 0.22) {
      totalFuzzy += titleBigram * 35;
    }

    if (totalFuzzy > 18) {
      fuzzyCandidates.push({
        entry,
        score: totalFuzzy + entry.priority * 0.8,
        bestWord: bestWord || undefined,
      });
    }
  }

  fuzzyCandidates.sort((a, b) => b.score - a.score);

  const combinedInferred = new Map<string, SearchResultItem>();

  if (bestIntent && bestIntent.score >= 42) {
    for (let i = 0; i < bestIntent.rule.targetIds.length; i++) {
      const targetId = bestIntent.rule.targetIds[i];
      const entry = entries.find((e) => e.id === targetId);
      if (entry) {
        combinedInferred.set(entry.id, {
          entry,
          score: bestIntent.score + (bestIntent.rule.targetIds.length - i) * 10,
          matchType: bestIntent.rule.isUnsupportedService ? 'fallback' : 'synonym',
          matchedHint: bestIntent.rule.inferredPhrase,
        });
      }
    }
  }

  for (const cand of fuzzyCandidates.slice(0, 6)) {
    if (!combinedInferred.has(cand.entry.id)) {
      combinedInferred.set(cand.entry.id, {
        entry: cand.entry,
        score: cand.score,
        matchType: 'fuzzy',
        matchedHint: cand.bestWord ? `Closest word: "${cand.bestWord}"` : undefined,
      });
    }
  }

  const inferredList = Array.from(combinedInferred.values()).sort((a, b) => b.score - a.score);

  if (inferredList.length > 0) {
    const topItem = inferredList[0];
    const inferredPhrase =
      bestIntent && bestIntent.score >= 42
        ? bestIntent.rule.inferredPhrase
        : topItem.entry.title;
    const guessReason =
      bestIntent && bestIntent.score >= 42
        ? bestIntent.rule.reason
        : topItem.matchedHint
          ? `Nothing matched "${query}" directly (${topItem.matchedHint}), so here is what we think you meant:`
          : `Nothing matched "${query}" directly — here is the closest thing we found:`;

    return {
      status: 'inferred',
      query,
      inferredPhrase,
      guessReason,
      results: inferredList.slice(0, 5),
      quickSuggestions: QUICK_SUGGESTIONS,
    };
  }

  // 4. Ultimate Soft Fallback for completely unrecognized / nonsense / off-topic queries
  // Never return an empty dead end — rank sensible starter pages using lightweight character overlap
  const fallbackTargets = [
    entries.find((e) => e.id === 'page-services'),
    entries.find((e) => e.id === 'page-quiz'),
    entries.find((e) => e.id === 'page-book'),
    entries.find((e) => e.id === 'page-rules'),
    entries.find((e) => e.id === 'page-faq'),
  ].filter((e): e is SearchEntry => Boolean(e));

  const rankedFallbacks: SearchResultItem[] = fallbackTargets
    .map((entry, index) => {
      const charOverlap = bigramSimilarity(
        normalizedQuery,
        normalizeText(`${entry.title} ${entry.keywords.join(' ')}`),
      );
      return {
        entry,
        score: 20 - index * 2 + charOverlap * 15,
        matchType: 'fallback' as const,
        matchedHint: 'Suggested best match',
      };
    })
    .sort((a, b) => b.score - a.score);

  return {
    status: 'inferred',
    query,
    inferredPhrase: rankedFallbacks[0]?.entry.title ?? 'What I Clean & Prices (£10 / £15)',
    guessReason: `We don’t have "${query}" on this site — here is what we think you might be looking for:`,
    results: rankedFallbacks.slice(0, 4),
    quickSuggestions: QUICK_SUGGESTIONS,
  };
}
