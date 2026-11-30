export type PageId =
  | 'home'
  | 'services'
  | 'why-choose-me'
  | 'gallery'
  | 'rules'
  | 'faq'
  | 'reviews'
  | 'weather'
  | 'car-type'
  | 'quiz'
  | 'book'
  | 'manage-booking'
  | 'client-login'
  | 'owner-login'
  | 'website-code'
  | 'website-made-with'
  | 'legal';

export interface ServicePackage {
  id: '120' | '180';
  name: string;
  tierLabel: string;
  durationMinutes: number;
  priceGBP: number;
  shortTitle: string;
  summary: string;
  electricSeatCleaner: boolean;
  highlights: string[];
  limitations?: string[];
}

export interface ZoneDetail {
  id: string;
  name: string;
  clean120: string;
  clean180: string;
  careNote: string;
}

export interface HouseRule {
  number: string;
  title: string;
  detail: string;
  shortConsent: string;
}

export interface StreetCoordinates {
  id: string;
  name: string;
  shortName: string;
  estate: string;
  lat: number;
  lng: number;
  postcodeArea: string;
  description: string;
}

export const ELIGIBLE_STREETS: readonly StreetCoordinates[] = [
  {
    id: 'abbotside',
    name: 'Abbotside Close',
    shortName: 'Abbotside Cl',
    estate: 'Urpeth Grange, Ouston, Chester-le-Street, UK',
    lat: 54.886,
    lng: -1.6128,
    postcodeArea: 'DH2 1TQ',
    description: 'Residential close in Urpeth Grange / Ouston (DH2 1TQ)',
  },
  {
    id: 'walden',
    name: 'Walden Close',
    shortName: 'Walden Cl',
    estate: 'Urpeth Grange, Ouston, Chester-le-Street, UK',
    lat: 54.8848,
    lng: -1.6134,
    postcodeArea: 'DH2 1TF',
    description: 'Quiet cul-de-sac in Urpeth Grange / Ouston (DH2 1TF)',
  },
  {
    id: 'leyburn',
    name: 'Leyburn Close',
    shortName: 'Leyburn Cl',
    estate: 'Urpeth Grange, Ouston, Chester-le-Street, UK',
    lat: 54.8844,
    lng: -1.6129,
    postcodeArea: 'DH2 1TD',
    description: 'Residential close in Urpeth Grange / Ouston (DH2 1TD)',
  },
] as const;

export const CONTACT_INFO = {
  email: 'baileysmiths.acc@gmail.com',
  telegramUrl: 'https://t.me/@workphone2026',
  telegramHandle: '@workphone2026',
  phoneDisplay: '',
  phoneHref: '',
};

export const EXPERIENCE_STATS = {
  carsCleaned: 0,
  streetsCovered: 3,
  age: 12,
  season: '6-Week School Holidays',
};

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: '120',
    name: '120 Minute Service (2 Hours)',
    tierLabel: 'Basic Light Clean',
    durationMinutes: 120,
    priceGBP: 10,
    shortTitle: 'Basic Light Clean',
    summary:
      'Best if your car is already mostly clean and just needs a quick vacuum and wipe-down. Because 2 hours goes quickly, I do NOT use my electric seat cleaner on this option.',
    electricSeatCleaner: false,
    highlights: [
      'Seat wipe with upholstery spray & microfibre cloth + quick vacuum',
      'Quick vacuum of carpets and floor mats',
      'Wipe down of dashboard, controls, screen & sunroof',
    ],
    limitations: [
      'No electric seat cleaner — seat & mat stains will not be deep-extracted',
      'No extra time for soft-brush crevice vacuuming',
    ],
  },
  {
    id: '180',
    name: '180 Minute Service (3 Hours)',
    tierLabel: 'Best Choice · Full Deep Clean',
    durationMinutes: 180,
    priceGBP: 15,
    shortTitle: 'Full 3-Hour Deep Clean',
    summary:
      'My best and most thorough clean—only £5 more for a full extra hour. I use my electric seat cleaner on BOTH your seats and stained floor mats to lift hidden stains, give your car a long deep vacuum, and brush dust out of every tiny gap.',
    electricSeatCleaner: true,
    highlights: [
      'Electric seat cleaner on seats to pull out hidden stains & leave them smelling great',
      'Electric seat cleaner on stained floor mats + hair & dust vacuum tool',
      'Long deep vacuum + soft brush attachment for tight gaps & crevices',
      'Full careful clean of dashboard, vents, screen, sunroof & roof lining',
    ],
  },
];

export const QUICK_COMPARISON_ROWS = [
  {
    feature: 'Time spent cleaning',
    basic: '2 hours (120 mins)',
    deep: '3 hours (180 mins)',
  },
  {
    feature: 'Electric seat cleaner (lifts hidden stains)',
    basic: 'No — wipe & vacuum only',
    deep: 'Yes — full seat stain removal',
  },
  {
    feature: 'Stained floor mats',
    basic: 'Vacuum only',
    deep: 'Vacuum + electric stain cleaner',
  },
  {
    feature: 'Tight gaps & crevices',
    basic: 'Quick cloth wipe',
    deep: 'Soft vacuum brush + deep wipe',
  },
  {
    feature: 'Online booking price',
    basic: '£10 online',
    deep: '£15 online',
  },
];

export const INTERIOR_ZONES: ZoneDetail[] = [
  {
    id: 'seats',
    name: 'Seats',
    clean120:
      'I spray upholstery cleaner, wipe with a microfibre cloth, and vacuum the seats. I do NOT use the electric seat cleaner (pick 180 mins if your seats have stains).',
    clean180:
      'I clean with upholstery spray and a microfibre cloth, vacuum thoroughly, and then run my electric seat cleaner over the seats to pull out hidden stains and leave them smelling fabulous.',
    careNote:
      'Want stains pulled out of your seats? Choose the 180-minute (£15) clean. Please remove loose child/booster seats before I start if you want the seat underneath cleaned.',
  },
  {
    id: 'dashboard',
    name: 'Dashboard & Buttons',
    clean120:
      'A quick wipe down of the main dashboard and driving controls using Purdy & Figg (a gentle natural surface cleaner) and a microfibre cloth.',
    clean180:
      'A careful, thorough clean with Purdy & Figg spray and a microfibre cloth into every crevice to pull out all hidden dust.',
    careNote: 'Safety rule: I never spray Purdy & Figg directly onto electric buttons so nothing gets damaged.',
  },
  {
    id: 'infotainment',
    name: 'Screen (Infotainment)',
    clean120:
      'Quick wipe with glass spray and a glass cloth to remove main fingerprints.',
    clean180:
      'Careful polish with glass cleaning spray and a glass cloth so the screen has zero fingerprints and looks brand new.',
    careNote: 'Safe for touchscreens and glossy dashboard displays.',
  },
  {
    id: 'mats',
    name: 'Floor Mats',
    clean120:
      'Quick vacuum with my dust-and-hair tool. Stains on mats are not treated.',
    clean180:
      'Full vacuum with my dust-and-hair tool, PLUS my electric seat cleaner on any stained floor mats to lift stains and leave them smelling lovely.',
    careNote: 'Removes trapped dog/cat hair, crumbs, and muddy marks.',
  },
  {
    id: 'vents',
    name: 'Air Vents',
    clean120:
      'Light surface wipe across the outside of the air vents.',
    clean180:
      'Careful slat-by-slat clean using glass spray sprayed onto a microfibre cloth first—never directly into the vents.',
    careNote: 'Why? Spraying straight into vents traps liquid inside, which blows back out when you turn the AC on.',
  },
  {
    id: 'sunroof',
    name: 'Sunroof / Moonroof',
    clean120:
      'Basic wipe with glass spray and a glass cloth.',
    clean180:
      'Full clean of the sunroof glass and plastic surround using glass spray and a glass cloth to clear all dust and fingerprints.',
    careNote: 'Leaves overhead glass clear without streaks.',
  },
  {
    id: 'headliner',
    name: 'Roof Lining (Inside Car Ceiling / Headliner)',
    clean120:
      'Light wipe with a water-dampened microfibre cloth over dusty spots.',
    clean180:
      'Careful dust removal across the inside roof fabric using a microfibre cloth with plain water (using Purdy & Figg only on stains water cannot remove).',
    careNote: 'Water cleans best without leaving soapy marks in the roof fabric.',
  },
  {
    id: 'crevices',
    name: 'Tight Gaps & Everything Else',
    clean120:
      'Quick wipe with Purdy & Figg and a microfibre cloth around pockets and console.',
    clean180:
      'I use the soft brush attachment on my vacuum to pull out dust that cloths cannot reach, plus Purdy & Figg and a microfibre cloth in every crevice (keeping away from electric switches).',
    careNote: 'Soft-brush vacuuming is only included in the 180-minute (£15) service.',
  },
];

export const HOUSE_RULES: HouseRule[] = [
  {
    number: '01',
    title: 'Take personal items out first',
    detail:
      'Please remove personal belongings beforehand—any rubbish or leftover clutter left inside the car goes in the bin. Just tell me before I start which car items (like phone cables, child seats, or ice scrapers) you want me to keep inside.',
    shortConsent: 'I will remove personal items (and tell Bailey which car items to keep).',
  },
  {
    number: '02',
    title: 'Park off the road',
    detail:
      'Park on your driveway or off the street so I can open all doors and work safely away from traffic.',
    shortConsent: 'My car will be parked safely off the road.',
  },
  {
    number: '03',
    title: 'Leave the handbrake on',
    detail:
      'Make sure the handbrake is firmly on—I am not responsible if the car rolls away or goes on an adventure!',
    shortConsent: 'I will leave the handbrake firmly on.',
  },
  {
    number: '04',
    title: 'Keep your car keys (do not give them to me)',
    detail:
      'Just unlock the car for me and keep your keys safe inside your house so I cannot accidentally lose them.',
    shortConsent: 'I will unlock the car and keep my keys (not give them to Bailey).',
  },
  {
    number: '05',
    title: 'Someone must be home',
    detail:
      'An adult needs to be at home while I clean in case any question or problem comes up (and so I can plug in my extension cord).',
    shortConsent: 'Someone will stay at home during the clean.',
  },
  {
    number: '06',
    title: 'Do not unplug my extension cord',
    detail:
      'I bring my own extension cord and will need an accessible plug socket at your house (outdoor or just inside) to power my hoover. Unplugging it cuts its power, so I will have to stop the clean early if that happens.',
    shortConsent: 'I will provide a plug socket and leave Bailey’s extension cord plugged in.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'after-booking',
    question: 'What should I expect after booking?',
    answer:
      'Right after booking, you will see your Booking Pass with a Download Image button so you can save or screenshot your slot straight away, plus instant access via Client Log In using your email and phone number.',
  },
  {
    id: 'cancellation-policy',
    question: 'What is the cancellation & refund policy?',
    answer:
      'You can cancel your booking anytime via Client Log In or your saved booking link to reopen the slot. However, once your booking is paid online, payments are strictly non-refundable even if you cancel.',
  },
  {
    id: 'selected-streets',
    question: 'Why do I only do selected streets in Urpeth?',
    answer:
      'I use a trolley to transport all of my cleaning gear and hoover on foot, which means I cannot travel far—and that is why I only cover Leyburn Close, Abbotside Close, and Walden Close in Urpeth.',
  },
  {
    id: 'hoover-volume',
    question: 'How loud is my hoover?',
    answer:
      'My vacuum operates at 56 dB on its lowest suction setting and 67–75 dB at maximum power (about the same volume as a normal household vacuum cleaner).',
  },
  {
    id: 'max-seats',
    question: 'Do I clean 7-seater cars or vehicles with more than 5 seats?',
    answer:
      'No — I only clean passenger cars with up to 5 seats (5 seats maximum). I do NOT clean 6-seaters, 7-seaters, large MPVs, or commercial vans because they take too long for my holiday time slots.',
  },
  {
    id: 'payment-method',
    question: 'How do payments work for cleans?',
    answer:
      'You can pay securely online via Monzo bank transfer details provided on your booking pass, or notify me when you have paid so I can approve your payment status.',
  },
  {
    id: 'rain-weather',
    question: 'What happens if it rains on the day of my appointment?',
    answer:
      'Because interior cleaning takes place inside your parked car with the doors open under cover or brief dry intervals, light rain is fine, but for heavy storms or torrential rain we may need to reschedule via your client login.',
  },
  {
    id: 'power-access',
    question: 'Do I need to provide electricity and plug socket access?',
    answer:
      'Yes! Please ensure an indoor or outdoor plug socket is accessible so I can plug in my extension lead for the hoover and upholstery extraction machine.',
  },
  {
    id: 'cleaning-time',
    question: 'How long do the cleans take?',
    answer:
      'The Light Clean takes approximately 120 minutes (2 hours), and the Deep Clean (with electric stain extraction) takes approximately 180 minutes (3 hours).',
  },
  {
    id: 'prepare-car',
    question: 'How should I prepare my car before Bailey arrives?',
    answer:
      'Please ensure your personal belongings, loose cash, valuables, and child seats are removed before your slot starts, and make sure your car is parked off-road with the handbrake on and keys kept indoors.',
  },
];

