import {
  CONTACT_INFO,
  ELIGIBLE_STREETS,
  FAQ_ITEMS,
  type FaqItem,
  HOUSE_RULES,
  type HouseRule,
  INTERIOR_ZONES,
  QUICK_COMPARISON_ROWS,
  SERVICE_PACKAGES,
  type ServicePackage,
  type StreetCoordinates,
  type ZoneDetail,
} from '../data/baileyData.ts';
import { normalizeAccountNumber, normalizeSortCode } from './monzo.ts';

export interface PromiseCardContent {
  id: string;
  value: string;
  label: string;
  useLiveBookingsCount?: boolean;
}

export interface ComparisonRowContent {
  feature: string;
  basic: string;
  deep: string;
}

export interface SiteContactContent {
  email: string;
  telegramUrl: string;
  telegramHandle: string;
  phoneDisplay: string;
  phoneHref: string;
}

export interface ExperienceStatsContent {
  age: number;
  season: string;
  carsCleanedCount: number;
  satisfactionRate: string;
  experienceBio: string;
}

export interface AnnouncementBannerContent {
  enabled: boolean;
  text: string;
  badgeText: string;
  linkText: string;
  linkPage: string;
}

export interface GalleryShowcaseItem {
  id: string;
  label: string;
  title: string;
  beforeAlt: string;
  afterAlt: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
  durationTag: string;
}

export interface LegalTermsContent {
  heading1: string;
  generalInfo: string;
  heading2: string;
  vehicleLimitations: string;
  heading3: string;
  paymentTerms: string;
  heading4: string;
  drivewayLiability: string;
  heading5: string;
  cancellationPolicy: string;
  heading6: string;
  weatherPolicy: string;
  heading7: string;
  governingLaw: string;
  copyrightText: string;
}

export interface NavLabelsContent {
  home: string;
  services: string;
  whyChooseMe: string;
  gallery: string;
  carType: string;
  quiz: string;
  weather: string;
  rules: string;
  faq: string;
  reviews: string;
  clientLogin: string;
  ownerLogin: string;
  legal: string;
  websiteCode: string;
  websiteMadeWith: string;
  bookCta: string;
  homeHeroPrimaryCta: string;
  homeHeroCarTypeCta: string;
  homeHeroServicesCta: string;
  shareButton: string;
  searchButton: string;
  volumeOnLabel: string;
  volumeOffLabel: string;
  darkModeLabel: string;
  lightModeLabel: string;
  footerShareLabel: string;
  footerRulesSuffix: string;
  homeServicesQuizButton: string;
  homeServicesCompareLink: string;
  homePackageCtaPrefix: string;
  homeStreetsMaxSeatsSuffix: string;
  homeBottomRulesPrefix: string;
}

export interface PageHeadersContent {
  servicesKicker: string;
  servicesComparisonTitle: string;
  servicesZonesTitle: string;
  servicesZonesSubtitle: string;
  servicesQuizButton: string;
  servicesTableColIncluded: string;
  servicesZonesExpandPrefix: string;
  servicesZonesCloseLabel: string;
  servicesZoneCareNotePrefix: string;
  galleryKicker: string;
  carTypeBadgePrefix: string;
  carTypeTitleStart: string;
  carTypeTitleHighlight: string;
  carTypeSubtitle: string;
  carTypeSeatWarningTitle: string;
  carTypeSeatWarningBody: string;
  carTypeSearchPlaceholder: string;
  carTypeCustomTitle: string;
  quizKicker: string;
  quizTitleStart: string;
  quizTitleHighlight: string;
  quizSubtitle: string;
  weatherKicker: string;
  weatherTitleStart: string;
  weatherTitleHighlight: string;
  weatherSubtitle: string;
  weatherRefreshButton: string;
  weatherGreatBadge: string;
  weatherOkayBadge: string;
  weatherWetBadge: string;
  weatherForecastTitle: string;
  weatherAutoRefreshNote: string;
  weatherMeteoPrompt: string;
  weatherMeteoUrl: string;
  weatherCtaTitle: string;
  weatherCtaSubtitle: string;
  rulesKicker: string;
  rulesTitleStart: string;
  rulesTitleHighlight: string;
  rulesSubtitle: string;
  rulesSeatWarningTitle: string;
  rulesSeatWarningBody: string;
  rulesListTitle: string;
  rulesListSubtitle: string;
  rulesContactTitle: string;
  rulesContactSubtitle: string;
  rulesGoToBookingButton: string;
  reviewsKicker: string;
  reviewsTitleStart: string;
  reviewsTitleHighlight: string;
  reviewsSubtitle: string;
  reviewsFormTitle: string;
  reviewsListTitle: string;
  reviewsNoCommentsText: string;
  reviewsSubmitButton: string;
  bookKicker: string;
  bookTitleStart: string;
  bookTitleHighlight: string;
  bookSubtitle: string;
  bookSeatWarningText: string;
  bookConfirmedTitle: string;
  bookScreenshotTitle: string;
  bookScreenshotBody: string;
  bookServiceAreaTitle: string;
  bookContactTitle: string;
  clientLoginKicker: string;
  clientLoginTitleStart: string;
  clientLoginTitleHighlight: string;
  clientLoginSubtitle: string;
  clientLoginButton: string;
  clientEditReviewsButton: string;
  clientDeleteReviewsButton: string;
  clientReviewsSectionTitle: string;
  manageBookingKicker: string;
  manageBookingTitleStart: string;
  manageBookingTitleHighlight: string;
  faqKicker: string;
  faqTitleStart: string;
  faqTitleHighlight: string;
  faqSubtitle: string;
  faqCardKicker: string;
  faqCardTitle: string;
  faqCardSubtitle: string;
  faqTapOpenLabel: string;
  faqTapCloseLabel: string;
  faqCtaTitle: string;
  faqCtaSubtitle: string;
  legalTitle: string;
  legalLastUpdatedLabel: string;
}

export interface PopupsAndFooterContent {
  motionKicker: string;
  motionTitle: string;
  motionDesc: string;
  motionBoxTitle: string;
  motionBoxBody: string;
  motionDeviceNote: string;
  motionFullTitle: string;
  motionFullDesc: string;
  motionReducedTitle: string;
  motionReducedDesc: string;
  volumeKicker: string;
  volumeTitle: string;
  volumeDesc: string;
  volumeBoxTitle: string;
  volumeBoxBody: string;
  volumeOnTitle: string;
  volumeOnBadge: string;
  volumeOnDesc: string;
  volumeOffTitle: string;
  volumeOffBadge: string;
  volumeOffDesc: string;
  shareModalTitlePrefix: string;
  shareModalSubtitle: string;
  shareCopyButton: string;
  shareCopiedButton: string;
  shareSocialHeading: string;
  footerPagesHeading: string;
  footerContactHeading: string;
  footerTelegramPrefix: string;
  footerPhonePrefix: string;
  homeHeroImageAlt: string;
  homeHeroImageCaption: string;
  homeHeroSparkleTitle: string;
  servicesHeroImageAlt: string;
  servicesHeroImageCaption: string;
  gallerySliderLabel: string;
  gallerySideBySideLabel: string;
  galleryBeforeLabel: string;
  galleryAfterLabel: string;
  galleryDragHint: string;
  loadingPageText: string;
  techNoticeEnabled: boolean;
  techNoticeBadge: string;
  techNoticeTitle: string;
  techNoticeBody: string;
  techNoticeButton: string;
  introEnabled: boolean;
  introBrandText: string;
  introBrandSymbol: string;
  introSubtitle: string;
  introSkipLabel: string;
  introDurationSeconds: number;
  introAnimationStyle: 'sheen' | 'rise' | 'zoom';
  welcomeBadge: string;
  welcomeScrollRequired: boolean;
  welcomeDisplayTitle: string;
  welcomeDisplayHint: string;
  welcomeAnimationsHeading: string;
  welcomeMusicHeading: string;
  welcomeAccountTitle: string;
  welcomeAccountHint: string;
  welcomeTabSavedLabel: string;
  welcomeTabClientLabel: string;
  welcomeTabSwitchClientLabel: string;
  welcomeTabGuestLabel: string;
  welcomeTabOwnerLabel: string;
  welcomeGuestTitle: string;
  welcomeGuestBody: string;
  welcomeReadyPrefix: string;
  welcomeCtaClient: string;
  welcomeCtaGuest: string;
  welcomeCtaOwner: string;
  welcomeCtaExisting: string;
}

export interface WhyChooseMeStatCard {
  value: string;
  label: string;
}

export interface WhyChooseMeCompetitorItem {
  id: string;
  name: string;
  whatTheyAre: string;
  locationArea: string;
  typicalPriceLabel: string;
  minComparePrice: number;
  maxComparePrice: number;
  bestSuitedFor: string;
  whyOverkillOrFrustrating: string[];
  myWinHeadline: string;
  whyImBetter: string[];
}

export interface WhyChooseMeMatrixRow {
  metric: string;
  bailey: string;
  concept: string;
  dmValets: string;
  justCarCare: string;
  stanley: string;
  pelton: string;
}

export interface WhyChooseMeTimelineStage {
  step: string;
  timeRange: string;
  title: string;
  myAction: string;
  elsewhere: string;
}

export interface WhyChooseMeGuaranteeItem {
  title: string;
  summary: string;
  details: string;
}

export interface WhyChooseMeContent {
  kicker: string;
  titleStart: string;
  titleHighlight: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  stats: WhyChooseMeStatCard[];
  switcherKicker: string;
  switcherTitle: string;
  switcherSubtitle: string;
  bestSuitedForLabel: string;
  baileyColPrefix: string;
  bookButtonPrefix: string;
  competitors: WhyChooseMeCompetitorItem[];
  matrixTitle: string;
  matrixSubtitle: string;
  matrixColFeature: string;
  matrixColBailey: string;
  matrixRows: WhyChooseMeMatrixRow[];
  timelineKicker: string;
  timelineTitle: string;
  timelineSubtitle: string;
  timelineBaileyLabel: string;
  timelineRushLabel: string;
  timelineSteps: WhyChooseMeTimelineStage[];
  guaranteesKicker: string;
  guaranteesTitle: string;
  guarantees: WhyChooseMeGuaranteeItem[];
}

export interface SearchBarContent {
  placeholder: string;
  submitButton: string;
  emptyHint: string;
  typingHintPrefix: string;
  popularHeading: string;
  popularChips: string[];
  aiOverviewTitle: string;
  aiLoadingLabel: string;
  peopleAlsoHeading: string;
  organicDomainLabel: string;
  blockedTitle: string;
  blockedHeadline: string;
  blockedBody: string;
  blockedOkButton: string;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export interface BookingFlowContent {
  step1Title: string;
  otherStreetLabel: string;
  otherStreetSorryPrefix: string;
  step2TitlePrefix: string;
  agreeAllLabel: string;
  step3Title: string;
  cashAgreementText: string;
  step4Title: string;
  submitButtonLabel: string;
  confirmedBadge: string;
  screenshotDoneTitle: string;
  screenshotDoneBody: string;
  screenshotConfirmButton: string;
  screenshotConfirmedButton: string;
  downloadPassButton: string;
  popConfettiButton: string;
  bookAnotherButton: string;
  dayOfChecklistLine: string;
  notifyOwnerTitle: string;
  prepChecklist: PrepChecklistItem[];
}

export interface QuizOptionContent {
  value: string;
  label: string;
  hint: string;
  points: number;
}

export interface QuizQuestionContent {
  id: string;
  stepTitle: string;
  prompt: string;
  helper: string;
  options: QuizOptionContent[];
}

export interface QuizConfigContent {
  analyzeWaitMs: number;
  analyzingMessages: string[];
  questions: QuizQuestionContent[];
}

export interface PageTitlesContent {
  services: string;
  whyChooseMe: string;
  gallery: string;
  rules: string;
  faq: string;
  reviews: string;
  weather: string;
  carType: string;
  quiz: string;
  book: string;
  manageBooking: string;
  clientLogin: string;
  ownerLogin: string;
  legal: string;
  websiteCode: string;
  websiteMadeWith: string;
}

export interface SeasonalTipItem {
  id: 'spring' | 'summer' | 'autumn' | 'winter';
  seasonName: string;
  monthsLabel: string;
  tipTitle: string;
  tipSummary: string;
  quickAction: string;
  recommendedPackageId: '120' | '180';
}

export interface SeasonalCareContent {
  enabled: boolean;
  kicker: string;
  sectionTitle: string;
  sectionSubtitle: string;
  ctaButtonText: string;
  tips: SeasonalTipItem[];
}

export interface MonzoPaymentContent {
  monzoMeInput: string;
  bankAccountName: string;
  bankSortCode: string;
  bankAccountNumber: string;
  bankName: string;
  enableBankTransferFallback: boolean;
  payeeDisplayName: string;
  checkoutTitle: string;
  checkoutInstructions: string;
  payButtonLabel: string;
  fallbackPendingNotice: string;
  confirmPaidButtonLabel: string;
  pendingPassTitle: string;
  unconfirmedWarningTitle: string;
  unconfirmedWarningBody: string;
  noRefundWarning: string;
  awaitingConfirmBadge: string;
  paidBadge: string;
  clientConfirmEmailSubject: string;
  clientConfirmEmailNote: string;
  ownerConfirmEmailSubject: string;
  ownerConfirmEmailNote: string;
  postServiceEmailSubject: string;
  postServiceEmailNote: string;
  clientCustomizeButtonLabel: string;
}

export interface EmailScheduleContent {
  clientBookedEnabled: boolean;
  clientBookedDelayMinutes: number;
  paymentReminderEnabled: boolean;
  paymentReminderDelayMinutes: number;
  clientConfirmEnabled: boolean;
  clientConfirmDelayMinutes: number;
  preServiceReminderEnabled: boolean;
  preServiceReminderMinutesBefore: number;
  postServiceEmailEnabled: boolean;
  postServiceDelayMinutes: number;
}

export interface EmailCustomizationContent {
  headerKicker: string;
  headerBrandName: string;
  headerTagline: string;
  accentColorHex: string;
  headerBgHex: string;
  showLogo: boolean;
  showHeroBanner: boolean;
  showFeatureBanner: boolean;
  showChecklistCard: boolean;
  footerBrandLine: string;
  footerSubtext: string;
  footerPolicyNote: string;
  confirmBadgeText: string;
  confirmCtaLabel: string;
  confirmSignOff: string;
  rescheduleBadgeText: string;
  clientRescheduleSubject: string;
  clientRescheduleIntro: string;
  clientRescheduleNote: string;
  ownerRescheduleSubject: string;
  ownerRescheduleIntro: string;
  ownerRescheduleNote: string;
}

export function formatEmailDelayText(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  if (mins === 0) return 'immediately';
  const days = Math.floor(mins / 1440);
  const remAfterDays = mins % 1440;
  const hours = Math.floor(remAfterDays / 60);
  const remMins = remAfterDays % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} day${days === 1 ? '' : 's'}`);
  if (hours > 0) parts.push(`${hours} hour${hours === 1 ? '' : 's'}`);
  if (remMins > 0) parts.push(`${remMins} min${remMins === 1 ? '' : 's'}`);
  return parts.join(' ');
}

export interface SiteContent {
  brandName: string;
  businessFullName: string;
  heroBadgeLocation: string;
  heroHeadlineStart: string;
  heroHeadlineHighlight: string;
  heroHeadlineEnd: string;
  heroIntro1: string;
  heroIntro2: string;
  promiseCards: PromiseCardContent[];
  streetsCardTitle: string;
  streetsCardDescription: string;
  holidayCardTitle: string;
  holidayCardPara1: string;
  holidayCardPara2: string;
  servicesSectionTitle: string;
  servicesSectionSubtitle: string;
  gallerySectionTitle: string;
  gallerySectionSubtitle: string;
  galleryCalloutTitle: string;
  galleryCalloutSubtitle: string;
  bottomCtaTitle: string;
  bottomCtaSubtitle: string;
  contact: SiteContactContent;
  streets: StreetCoordinates[];
  packages: ServicePackage[];
  comparisonRows: ComparisonRowContent[];
  interiorZones: ZoneDetail[];
  houseRules: HouseRule[];
  faqs: FaqItem[];
  footerDescription: string;
  footerTagline: string;
  legalNoticeNote: string;
  experienceStats: ExperienceStatsContent;
  announcementBanner: AnnouncementBannerContent;
  galleryShowcases: GalleryShowcaseItem[];
  legalTerms: LegalTermsContent;
  navLabels: NavLabelsContent;
  pageHeaders: PageHeadersContent;
  popups: PopupsAndFooterContent;
  whyChooseMe: WhyChooseMeContent;
  searchBar: SearchBarContent;
  bookingFlow: BookingFlowContent;
  monzoPayment: MonzoPaymentContent;
  emailSchedule: EmailScheduleContent;
  emailCustomization: EmailCustomizationContent;
  quizConfig: QuizConfigContent;
  seasonalCare: SeasonalCareContent;
  pageTitles: PageTitlesContent;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: "Bailey's car interior cleaning service ®",
  businessFullName: "Bailey's car interior cleaning service ®",
  heroBadgeLocation: 'Urpeth Estate, UK',
  heroHeadlineStart: 'Super fresh',
  heroHeadlineHighlight: 'car interior cleaning',
  heroHeadlineEnd: 'right on your driveway!',
  heroIntro1:
    'Hello! I’m Bailey, I’m 12 years old, and I clean your car’s interior myself over the 6-week school holidays—trolley, hoover, and Purdy & Figg ready to roll!',
  heroIntro2:
    'I only clean cars (5 seats max) on Leyburn Close, Abbotside Close, and Walden Close.',
  promiseCards: [
    {
      id: 'age',
      value: 'Age 12',
      label: 'Cleaned personally by Bailey',
      useLiveBookingsCount: false,
    },
    {
      id: 'price',
      value: 'Starts at £10',
      label: 'Easy online Monzo transfer',
      useLiveBookingsCount: false,
    },
    {
      id: 'limit',
      value: 'Max 5 Seats',
      label: "I don't clean cars with more than 5 seats",
      useLiveBookingsCount: false,
    },
    {
      id: 'card-1795184262915',
      value: '5-Star Care',
      label: 'Friendly service',
      useLiveBookingsCount: false,
    },
  ],
  streetsCardTitle: 'Only these 3 streets',
  streetsCardDescription:
    'Because I walk over on foot with a trolley carrying my hoover and extension cord, I only clean cars for clients living on:',
  holidayCardTitle: '6-week holiday hours',
  holidayCardPara1:
    'I offer this service during the 6-week summer school holidays on set dates and times.',
  holidayCardPara2:
    'You can check available slots on the booking calendar—if a week looks fully booked, it just means I’m away or not available that week.',
  servicesSectionTitle: 'Two simple cleans, paid cleanly on the app',
  servicesSectionSubtitle:
    'Pick the quick £10 tidy or the full £15 deep clean with stain removal.',
  gallerySectionTitle: 'Before & after photos',
  gallerySectionSubtitle:
    'Same car, exact same spot — slide across to see the difference after a 180-minute (£15) clean.',
  galleryCalloutTitle: 'Want your car looking like this?',
  galleryCalloutSubtitle:
    'Available exclusively on Leyburn Close, Abbotside Close & Walden Close (cars up to 5 seats).',
  bottomCtaTitle: 'Ready to get your car looking brand new?',
  bottomCtaSubtitle:
    'Check your street, remember 5 seats max, agree to the 6 rules, and pay straight on the app when booking.',
  contact: { ...CONTACT_INFO },
  streets: ELIGIBLE_STREETS.map((s) => ({ ...s })),
  packages: SERVICE_PACKAGES.map((p) => ({
    ...p,
    highlights: [...p.highlights],
    limitations: p.limitations ? [...p.limitations] : [],
  })),
  comparisonRows: QUICK_COMPARISON_ROWS.map((r) => ({ ...r })),
  interiorZones: INTERIOR_ZONES.map((z) => ({ ...z })),
  houseRules: HOUSE_RULES.map((h) => ({ ...h })),
  faqs: FAQ_ITEMS.map((f) => ({ ...f })),
  footerDescription:
    'Cleaned personally by Bailey (age 12) over the 6-week holidays. Only for cars up to 5 seats on Leyburn Cl, Abbotside Cl & Walden Cl in Urpeth residential estate, UK.',
  footerTagline: 'Urpeth Residential Estate, UK · Easy in-app payment when booking',
  legalNoticeNote:
    'Services are operated independently by Bailey (aged 12) within Urpeth residential estate, Chester-le-Street, UK.',
  experienceStats: {
    age: 12,
    season: '6-Week Summer Holidays',
    carsCleanedCount: 24,
    satisfactionRate: '100% 5-Star Satisfaction',
    experienceBio:
      'I’m Bailey, aged 12. I walk over right to your driveway on Leyburn, Abbotside, or Walden Close with my trolley, hoover, extension lead, and natural Purdy & Figg cleaner ready to transform your car’s interior.',
  },
  announcementBanner: {
    enabled: false,
    text: 'Summer school holiday bookings now open on Leyburn, Abbotside & Walden Close! Limited slots each week.',
    badgeText: 'HOLIDAY UPDATE',
    linkText: 'Book a Slot',
    linkPage: 'book',
  },
  galleryShowcases: [
    {
      id: 'front-cabin',
      label: 'Front Cabin & Floor',
      title: 'Driver Seat, Door Sill & Front Footwell',
      beforeAlt:
        'Before cleaning: dirty driver fabric seat with stains and crumbs and muddy front footwell',
      afterAlt:
        'After cleaning: spotless driver fabric seat, clean door sill, and vacuumed footwell',
      beforeImageUrl: '',
      afterImageUrl: '',
      durationTag: '180 mins (£15)',
    },
    {
      id: 'rear-seats',
      label: 'Back Seats & Mats',
      title: 'Back Bench Upholstery & Tailored Floor Mats',
      beforeAlt:
        'Before cleaning: rear car seats covered in crumbs and scuff stain with leafy muddy floor mats',
      afterAlt:
        'After cleaning: spotless rear fabric seats and vacuum-striped clean tailored floor mats',
      beforeImageUrl: '',
      afterImageUrl: '',
      durationTag: '180 mins (£15)',
    },
    {
      id: 'dashboard-vents',
      label: 'Dashboard & Screen',
      title: 'Infotainment Display, Air Vents & Passenger Seat',
      beforeAlt:
        'Before cleaning: smudged fingerprints on infotainment screen, dusty air vents, and crumbs on seat',
      afterAlt:
        'After cleaning: crystal-clear infotainment screen, spotless air vents, and crumb-free passenger seat',
      beforeImageUrl: '',
      afterImageUrl: '',
      durationTag: '180 mins (£15)',
    },
  ],
  legalTerms: {
    heading1: '1. GENERAL INFORMATION',
    generalInfo:
      'This website and the car interior cleaning services offered here are operated independently by Bailey (aged 12) operating as a sole local provider within Urpeth Estate, UK. Use of this website constitutes agreement to the terms set forth herein.',
    heading2: '2. SERVICE SCOPE AND VEHICLE LIMITATIONS',
    vehicleLimitations:
      'Services are strictly restricted to passenger vehicles with a maximum seating capacity of five (5) seats. Vehicles exceeding five seats (including six, seven, or more seats, large MPVs, and commercial vans) are categorically excluded from service. Bookings made for ineligible vehicles are subject to immediate cancellation without liability.',
    heading3: '3. MONZO.ME PAYMENT & CONFIRMATION TERMS',
    paymentTerms:
      'All cleaning fees (£10 for 120 mins or £15 for 180 mins) are paid right after booking via Bailey’s Monzo.me link shown on this website (supporting any debit card, Apple Pay, Google Pay, or Monzo). Submitting a booking only holds a provisional slot — your appointment is NOT officially confirmed and will NOT go ahead unless Bailey confirms payment in Owner Log In (which sends your official confirmation email).',
    heading4: '4. CLIENT RESPONSIBILITIES AND LIABILITY DISCLAIMER',
    drivewayLiability:
      'Clients must ensure their vehicle is parked securely off the public road on a private driveway with the handbrake firmly engaged. All personal belongings, currency, and sensitive items must be removed prior to the commencement of the clean. The service provider accepts no liability for pre-existing wear, mechanical issues, or accidental rolling due to improper handbrake application.',
    heading5: '5. CANCELLATION & NO-REFUND POLICY',
    cancellationPolicy:
      'Clients may cancel their booking at any time using Client Log In (with their booking email and phone number) or their saved booking link to reopen the calendar slot. Online rescheduling is not available; simply cancel and create a new booking instead. Strictly no refunds once paid: online payments are non-refundable if you cancel your booking.',
    heading6: '6. WEATHER POLICY',
    weatherPolicy:
      'Because equipment is trolleyed outdoors, in the event of persistent heavy rain, high winds, or severe weather warnings, Bailey may contact you directly to agree on a dry window or postpone to the next available sunny slot without penalty.',
    heading7: '7. GOVERNING LAW',
    governingLaw:
      'These terms and conditions are governed by and construed in accordance with the laws of England and Wales. Any disputes relating to these terms shall be subject to the exclusive jurisdiction of the courts of England.',
    copyrightText: 'All rights reserved.',
  },
  navLabels: {
    home: 'Home',
    services: 'What I Clean',
    whyChooseMe: 'Why Choose Me',
    gallery: 'Before & After Photos',
    carType: 'Car Type',
    quiz: 'Clean Quiz',
    weather: 'Weather',
    rules: 'Rules',
    faq: 'FAQs',
    reviews: 'Reviews',
    clientLogin: 'Client Log In',
    ownerLogin: 'Owner Log In',
    legal: 'Legal',
    websiteCode: 'Website Code',
    websiteMadeWith: 'Website Made With',
    bookCta: 'Book a Clean',
    homeHeroPrimaryCta: 'Check Your Street & Book',
    homeHeroCarTypeCta: 'Check Your Car Type',
    homeHeroServicesCta: 'See What I Clean',
    shareButton: 'Share',
    searchButton: 'Search',
    volumeOnLabel: 'Volume On',
    volumeOffLabel: 'Volume Off',
    darkModeLabel: 'Dark',
    lightModeLabel: 'Light',
    footerShareLabel: 'Share website',
    footerRulesSuffix: '& Service Area',
    homeServicesQuizButton: 'Not sure? Take Self-Assessment Quiz',
    homeServicesCompareLink: 'Compare every detail →',
    homePackageCtaPrefix: 'Check Street & Book',
    homeStreetsMaxSeatsSuffix: 'Max 5 seats',
    homeBottomRulesPrefix: 'Read',
  },
  pageHeaders: {
    servicesKicker: 'What I clean (cars up to 5 seats)',
    servicesComparisonTitle: 'Quick comparison',
    servicesZonesTitle: 'How I clean every part of your car',
    servicesZonesSubtitle:
      'Tap any part below to see what I use and how I keep your car’s electrics and fabric safe.',
    servicesQuizButton: 'Not sure which clean? Take 60s Self-Assessment Quiz',
    servicesTableColIncluded: 'What’s included',
    servicesZonesExpandPrefix: 'Expand all',
    servicesZonesCloseLabel: 'Close all',
    servicesZoneCareNotePrefix: 'Care note:',
    galleryKicker: 'Before & after',
    carTypeBadgePrefix: 'All-Marques Vehicle Database',
    carTypeTitleStart: 'Check Your',
    carTypeTitleHighlight: 'Car Type',
    carTypeSubtitle:
      'Search or browse through every car brand and model ever made—from classic British heritage, family hatchbacks, and modern electric cars to supercars. Bailey will verify if it can be cleaned on your driveway!',
    carTypeSeatWarningTitle: 'Important Rule: Maximum 5 Seats Only!',
    carTypeSeatWarningBody:
      'Bailey does NOT clean cars with more than 5 seats (no 6-seaters, 7-seaters, 8/9-seaters, or commercial vans). Standard 2, 4, and 5-seater cars and 5-seater SUVs are 100% welcome!',
    carTypeSearchPlaceholder: 'Search car brand or model (e.g. Fiesta, Qashqai, Golf, Range Rover)...',
    carTypeCustomTitle: 'Any other car? Check seats yourself',
    quizKicker: 'Self-assessment quiz',
    quizTitleStart: 'Which clean does',
    quizTitleHighlight: 'your car need?',
    quizSubtitle:
      'Answer 11 fast questions about your seats, crumbs, pets, boot, car size, and street. We’ll check your answers and recommend the best clean for your car!',
    weatherKicker: 'Urpeth Residential Estate, UK · Updates daily',
    weatherTitleStart: 'Current',
    weatherTitleHighlight: 'Driveway Weather',
    weatherSubtitle:
      'Check today’s live weather and the 7-day forecast before picking a booking slot—dry days are best for cleaning with all car doors open!',
    weatherRefreshButton: 'Refresh Forecast',
    weatherGreatBadge: 'Great Cleaning Weather',
    weatherOkayBadge: 'Decent Cleaning Weather',
    weatherWetBadge: 'Wet / Indoors Recommended',
    weatherForecastTitle: '7-Day Daily Forecast',
    weatherAutoRefreshNote: 'Refreshes every day automatically',
    weatherMeteoPrompt: 'View the full Urpeth weather forecast on Meteo.uk:',
    weatherMeteoUrl: 'https://meteo.uk/45051/urpeth',
    weatherCtaTitle: 'Spotted a dry day on the forecast?',
    weatherCtaSubtitle:
      'Complete the 3 quick checks to open Bailey’s booking calendar and grab your slot.',
    rulesKicker: 'Rules & service area',
    rulesTitleStart: 'Everything to know',
    rulesTitleHighlight: 'before I arrive',
    rulesSubtitle: 'Here is where I clean, when I’m available, and my simple driveway rules.',
    rulesSeatWarningTitle: 'Maximum 5 seats only (no 6, 7, 8 or 9-seaters!)',
    rulesSeatWarningBody:
      'I do not clean cars with more than 5 seats (like 7-seater SUVs, large MPVs, minibuses, or commercial vans). Not sure about your car? Check our car checker tool first!',
    rulesListTitle: 'My driveway rules',
    rulesListSubtitle: 'Please follow these so I can work safely and finish your car properly.',
    rulesContactTitle: 'Contact Bailey',
    rulesContactSubtitle: 'Message me if you have any questions about your car.',
    rulesGoToBookingButton: 'Go to Booking',
    reviewsKicker: 'Client reviews',
    reviewsTitleStart: 'Leave a',
    reviewsTitleHighlight: 'review for Bailey!',
    reviewsSubtitle:
      'Did Bailey clean your car interior? Share your feedback below—no sign-in needed, and you can choose whether visitors can comment on your review!',
    reviewsFormTitle: 'Write a review',
    reviewsListTitle: 'Verified neighbour reviews',
    reviewsNoCommentsText: 'Comments turned off for this review',
    reviewsSubmitButton: 'Submit Review',
    bookKicker: 'Book directly on Bailey’s website',
    bookTitleStart: 'Book your car clean',
    bookTitleHighlight: 'right here!',
    bookSubtitle:
      'No external booking links needed — complete the checks, pick your package, choose an open date and time, and fill in your details below.',
    bookSeatWarningText:
      'Important car limit: I do not clean cars with more than 5 seats (such as 6, 7, 8 or 9-seaters, large MPVs, or commercial vans). Make sure your car has 5 seats or fewer before booking!',
    bookConfirmedTitle: 'Booking Confirmed!',
    bookScreenshotTitle: 'Important: Take a Screenshot of This Booking Now!',
    bookScreenshotBody:
      'We do not send reminder messages before your clean. Take a screenshot of your booking pass below (or tap Download Image) right now so you can’t forget your appointment!',
    bookServiceAreaTitle: 'Who do I deliver my services to?',
    bookContactTitle: 'Contact Bailey',
    clientLoginKicker: 'Client Portal',
    clientLoginTitleStart: 'View or cancel',
    clientLoginTitleHighlight: 'your booking',
    clientLoginSubtitle:
      'Enter the exact email address and phone number you used when booking to check your appointment, add notes, or cancel free anytime.',
    clientLoginButton: 'Find My Bookings',
    clientEditReviewsButton: 'Edit My Reviews',
    clientDeleteReviewsButton: 'Delete My Reviews',
    clientReviewsSectionTitle: 'My Reviews',
    manageBookingKicker: 'Self-service booking page',
    manageBookingTitleStart: 'View or Cancel',
    manageBookingTitleHighlight: 'Your Booking',
    faqKicker: 'Got a question?',
    faqTitleStart: 'All the answers',
    faqTitleHighlight: 'before you book',
    faqSubtitle:
      'Everything you need to know about my £10 and £15 cleans, street coverage, Purdy & Figg products, wet weather, and driveway rules.',
    faqCardKicker: 'Common questions',
    faqCardTitle: 'Frequently asked questions',
    faqCardSubtitle: 'Tap any question below to pop it open and read the answer!',
    faqTapOpenLabel: 'Tap to open',
    faqTapCloseLabel: 'Tap to close',
    faqCtaTitle: 'Still unsure or ready to book?',
    faqCtaSubtitle:
      'You can check every interior zone I clean or go straight to choosing your slot.',
    legalTitle: 'LEGAL NOTICE AND TERMS OF SERVICE',
    legalLastUpdatedLabel: 'Last updated: November 2026',
  },
  popups: {
    motionKicker: 'Quick comfort check before you enter',
    motionTitle: "Hey there! Welcome to Bailey's car interior cleaning service ®",
    motionDesc:
      'Before we jump into the website, pick how you’d like the animations and moving background to behave on your screen.',
    motionBoxTitle: 'Do you have epilepsy, motion sensitivity, or prefer a still screen?',
    motionBoxBody:
      'Our full website is packed with bouncy animations, playful hover movements, and floating soap-bubble shapes (never any flashing lights). You can turn all movement off below—and switch anytime from the bottom of the page.',
    motionDeviceNote:
      'Your device already has “Reduce Motion” turned on, so we recommend picking the Calm Mode option below.',
    motionFullTitle: 'Enter with Full Motion & Animations',
    motionFullDesc:
      'Smooth page animations, interactive card bounces, and floating background bubbles.',
    motionReducedTitle: 'Enter with Reduced Motion (Calm Mode)',
    motionReducedDesc:
      'Best for epilepsy or motion sensitivity—freezes the background and turns off moving animations.',
    volumeKicker: 'Sound & music preference',
    volumeTitle: 'How would you like your sound?',
    volumeDesc:
      'Bailey has a cheerful instrumental music track ready for the website. Choose how you’d like your sound to start.',
    volumeBoxTitle: 'Would you like background music while you browse?',
    volumeBoxBody:
      'You can choose volume on or volume off right now—and you can always mute or unmute anytime using the music button in the top menu or page footer.',
    volumeOnTitle: 'Volume On',
    volumeOnBadge: 'Play Music',
    volumeOnDesc:
      'Play cheerful instrumental background music while exploring Bailey’s car care services.',
    volumeOffTitle: 'Volume Off',
    volumeOffBadge: 'Muted',
    volumeOffDesc: 'Keep all sound turned off and browse in silent mode.',
    shareModalTitlePrefix: 'Share',
    shareModalSubtitle:
      'Know someone nearby who wants a super fresh car interior? Send them this link!',
    shareCopyButton: 'Copy Link',
    shareCopiedButton: 'Copied!',
    shareSocialHeading: 'Share on social or message apps',
    footerPagesHeading: 'Pages',
    footerContactHeading: 'Contact Bailey',
    footerTelegramPrefix: 'Telegram:',
    footerPhonePrefix: '',
    homeHeroImageAlt: 'Freshly cleaned car interior parked on a UK residential driveway',
    homeHeroImageCaption: 'Spotless seats, dust-free dashboard, and clean floor mats',
    homeHeroSparkleTitle: 'Tap for a sparkle!',
    servicesHeroImageAlt:
      'Clean car dashboard, air vents, and screen with a folded blue microfibre cloth',
    servicesHeroImageCaption: 'Dust-free vents and fingerprint-free screen',
    gallerySliderLabel: 'Slider View',
    gallerySideBySideLabel: 'Side by Side',
    galleryBeforeLabel: 'BEFORE',
    galleryAfterLabel: 'AFTER',
    galleryDragHint: 'Drag slider left/right',
    loadingPageText: 'Loading page...',
    techNoticeEnabled: true,
    techNoticeBadge: 'Website Notice',
    techNoticeTitle: 'Website Experiencing Technical Difficulties',
    techNoticeBody:
      "Heads up! This website is currently experiencing technical difficulties and has a few bugs. I'm actively working on fixing everything right now—thank you for your patience! If anything looks broken when trying to book, please email or message me on Telegram directly.",
    techNoticeButton: 'Got It, Continue to Website',
    introEnabled: true,
    introBrandText: "Bailey's car interior cleaning service",
    introBrandSymbol: '®',
    introSubtitle: 'Welcome to my website',
    introSkipLabel: 'Tap anywhere to skip',
    introDurationSeconds: 2.6,
    introAnimationStyle: 'sheen',
    welcomeBadge: 'All-in-One Welcome & Site Setup',
    welcomeScrollRequired: true,
    welcomeDisplayTitle: 'Display & Sound Preferences',
    welcomeDisplayHint: 'Changeable anytime from the page footer',
    welcomeAnimationsHeading: 'Animations & Motion',
    welcomeMusicHeading: 'Background Music',
    welcomeAccountTitle: 'Loyalty Account & Access',
    welcomeAccountHint: 'Load personal loyalty tier & £0.00–£3.50 rewards',
    welcomeTabSavedLabel: 'Saved Account',
    welcomeTabClientLabel: 'Returning Client',
    welcomeTabSwitchClientLabel: 'Switch Client',
    welcomeTabGuestLabel: 'Haven’t Booked Yet',
    welcomeTabOwnerLabel: 'Owner Bypass',
    welcomeGuestTitle: 'Browsing as a New Visitor (Guest)',
    welcomeGuestBody:
      'No past booking needed—explore services, prices, and book your first clean. You’ll start earning loyalty rewards automatically after your first completed clean.',
    welcomeReadyPrefix: 'Ready:',
    welcomeCtaClient: 'Sign In & Enter Website →',
    welcomeCtaGuest: 'Enter Website as Guest →',
    welcomeCtaOwner: 'Unlock & Enter Website →',
    welcomeCtaExisting: 'Apply Settings & Enter Website →',
  },
  whyChooseMe: {
    kicker: 'Why Choose Me? · Honest Local Comparison',
    titleStart: 'Why Choose My Driveway Clean Over',
    titleHighlight: 'Local Valets & Car Washes',
    subtitle:
      'Around Urpeth, Pelton, and Stanley, most drivers only have two options: pay £125–£160+ at a detailing studio or mobile van, or pay £15–£30+ to rush through a 20-minute hand car wash queue. Here is how my £10 / £15 interior clean stacks up against Concept Auto Detailing, DMValets, Just Car Care LTD, Stanley Hand Car Wash, and Pelton Hand Car Wash.',
    primaryCta: 'Book Your Driveway Clean',
    secondaryCta: 'Compare £10 vs £15 Clean',
    stats: [
      { value: '£10 / £15', label: 'Flat fee vs £125–£160 detailers' },
      { value: '120–180 mins', label: '6× longer than 25m car wash bays' },
      { value: 'Monzo.me', label: 'Quick & easy pay link' },
      { value: '£0 SUV fee', label: 'Same price for all cars up to 5 seats' },
    ],
    switcherKicker: 'Pick a Local Option to Compare Directly',
    switcherTitle: 'How I compare with each of these 5 local businesses',
    switcherSubtitle:
      'Click any business below to see what they actually charge, what they are built for, and why my driveway interior clean makes more sense for everyday cars.',
    bestSuitedForLabel: 'Best suited for:',
    baileyColPrefix: 'My Driveway Clean vs.',
    bookButtonPrefix: 'Book',
    competitors: [
      {
        id: 'concept-auto',
        name: 'Concept Auto Detailing',
        whatTheyAre: 'Full-service mobile & studio detailing specialist',
        locationArea: 'County Durham mobile / Newcastle studio',
        typicalPriceLabel: '£125–£145 (Interior only) · £199–£250 (Full)',
        minComparePrice: 125,
        maxComparePrice: 145,
        bestSuitedFor:
          'High-budget show-car restoration or full exterior + interior studio detailing.',
        whyOverkillOrFrustrating: [
          'Their interior-only package starts at £125 (small car) and rises to £135 (medium) and £145 (large SUV).',
          'Wet seat shampoo/extraction is an optional extra charge on top of those £125–£145 prices.',
          'Bigger cars pay more simply for being slightly larger, even if they still only have 5 seats.',
        ],
        myWinHeadline: 'Same fresh, clean cabin for £15 — saving you £110–£130 every clean',
        whyImBetter: [
          'If your family car just needs crumbs, pet hair, and stained seats sorted, paying £125+ is complete overkill. My £15 Deep Clean already includes electric seat and floor mat stain extraction at no extra cost.',
          'I charge the exact same £10 or £15 flat price whether you drive a small hatchback or a 5-seat SUV.',
          'Book your slot online in 60 seconds, pay directly on the app, and keep your car keys safely inside your house.',
        ],
      },
      {
        id: 'dm-valets',
        name: 'DMValets',
        whatTheyAre: 'Commercial North East mobile valeting van',
        locationArea: 'Covers Durham, Chester-le-Street & Stanley',
        typicalPriceLabel: 'From £160 (Deep Clean) · £35+ (Exterior only)',
        minComparePrice: 160,
        maxComparePrice: 160,
        bestSuitedFor:
          'Full inside-and-out commercial mobile valets or work fleets needing exterior decontamination.',
        whyOverkillOrFrustrating: [
          'Their Deep Clean starts from £160 because you are paying for an inside-and-out van package and commercial travel overheads.',
          'There is no £10 or £15 interior-only option when the outside of your car is already fine.',
          'Requires a commercial valeting van and van equipment setting up outside in your street.',
        ],
        myWinHeadline: 'Save £145+ when you only want the inside of your car cleaned properly',
        whyImBetter: [
          'Because I walk over on foot with a trolley, I have zero van fuel or business overheads — so all £10 or £15 goes straight into carefully cleaning your interior.',
          'No big van blocking the cul-de-sac on Leyburn, Abbotside, or Walden Close, and no diesel fumes outside your house.',
          'You still get 3 full hours of vacuuming, soft-brush crevice dusting, Purdy & Figg wipe-downs, and electric seat & mat stain extraction for £15.',
        ],
      },
      {
        id: 'just-car-care',
        name: 'Just Car Care LTD',
        whatTheyAre: 'Detailing supply shop & PPF / Ceramic Coating studio',
        locationArea: 'Washington workshop (serving Chester-le-Street & Durham)',
        typicalPriceLabel: 'Commercial Studio Rates (PPF / Ceramic / Enhancement)',
        minComparePrice: 95,
        maxComparePrice: 180,
        bestSuitedFor:
          'Buying detailing bottles, or booking £100s+ of paint protection film (PPF), tinting, or ceramic coating.',
        whyOverkillOrFrustrating: [
          'They focus on specialist workshop services (PPF, ceramic coatings, tinting) and selling retail car-care products — not budget-friendly neighbourhood interior cleans.',
          'You have to drive over to Washington (~15 mins each way), drop off your car, and arrange a lift back.',
          'Your car stays at an industrial unit instead of staying safely parked on your own drive.',
        ],
        myWinHeadline:
          'No drive to Washington and no studio prices — done outside your own front door',
        whyImBetter: [
          'Instead of giving up half a day dropping your car off in Washington and paying commercial studio prices, you stay indoors at home on your sofa.',
          'Your car stays unlocked on your own driveway while you hold onto your keys indoors.',
          'Simple, honest £10 or £15 flat rate paid cleanly online on the app with zero commercial detailing surcharges.',
        ],
      },
      {
        id: 'stanley-wash',
        name: 'Stanley Hand Car Wash',
        whatTheyAre: 'Drive-in roadside hand car wash & fast mini-valet',
        locationArea: 'Chester Road, Stanley (DH9 0TJ)',
        typicalPriceLabel: '~£15–£30+ (size-based fast mini-valet)',
        minComparePrice: 15,
        maxComparePrice: 30,
        bestSuitedFor:
          'A fast exterior blast when you happen to be driving past Stanley and need dirt rinsed off.',
        whyOverkillOrFrustrating: [
          'Drive-in bays have to keep the queue moving — they typically spend just 15–30 minutes rushing the inside.',
          'No electric wet seat extraction for muddy mats or spilt drinks; just a quick dry hoover pass and glossy dash spray.',
          'You drive out to Chester Road, wait behind other cars, hand your keys to bay staff, and pay higher prices for crossovers or SUVs.',
        ],
        myWinHeadline:
          'Spend the same £15 — and get 3 full hours of care instead of a 25-minute rush',
        whyImBetter: [
          'For the same £15 a quick mini-valet costs, I spend 180 uninterrupted minutes on your interior alone (roughly 6× longer than a busy wash bay).',
          'I use fresh microfibre cloths with gentle Purdy & Figg and a separate glass cloth on your screen — never shared wet rags used on 30 muddy vans before yours.',
          'Zero driving into Stanley, zero queuing in the rain, electric seat & mat extraction included, and zero extra charge for 5-seat SUVs.',
        ],
      },
      {
        id: 'pelton-wash',
        name: 'Pelton Hand Car Wash',
        whatTheyAre: 'Local roadside drive-in hand car wash',
        locationArea: '28–29 Front Street, Pelton (DH2 1LU)',
        typicalPriceLabel: '~£15–£30+ (size-based fast mini-valet)',
        minComparePrice: 15,
        maxComparePrice: 30,
        bestSuitedFor:
          'Grabbing a quick exterior rinse on Front Street if you do not mind waiting roadside.',
        whyOverkillOrFrustrating: [
          'Busy Front Street queues mean interiors get a quick 15–30 minute vacuum and wipe before the next car pulls into the bay.',
          'Quick forecourt spraying can leave greasy residue on steering buttons or mist blown straight into air vents.',
          'Walk-in queue only with no set time slot, keys handed over to staff, and larger cars charged extra.',
        ],
        myWinHeadline:
          'Why queue on Front Street for 20 minutes when I can spend 3 hours on your drive?',
        whyImBetter: [
          'You book an exact time slot online in 60 seconds, download a Booking Pass, and never have to drive down to Pelton or wait by the roadside.',
          'I never spray cleaner onto electric buttons or inside air vents — everything goes onto a fresh cloth first, with plain water used safely on the roof lining.',
          'At £15, you get full electric stain extraction on seats and mats plus soft-brush crevice vacuuming that no quick hand car wash has time to do.',
        ],
      },
    ],
    matrixTitle: 'All 5 businesses side by side in one simple table',
    matrixSubtitle:
      'Every key difference on price, time spent inside, stain removal, travel, and key safety.',
    matrixColFeature: 'What Matters',
    matrixColBailey: 'My Service (Bailey)',
    matrixRows: [
      {
        metric: 'Interior Clean Cost',
        bailey: '£10 (2h) or £15 (3h) flat',
        concept: '£125–£145 (Interior only)',
        dmValets: 'From £160 (Deep Clean)',
        justCarCare: 'Studio quotes (PPF / Ceramic)',
        stanley: '~£15–£30+ mini-valet',
        pelton: '~£15–£30+ mini-valet',
      },
      {
        metric: 'Time Focused Inside',
        bailey: '120–180 full minutes',
        concept: 'Scheduled studio/van slot',
        dmValets: 'Split inside + outside van job',
        justCarCare: 'Workshop drop-off',
        stanley: '~15–30 mins quick rush',
        pelton: '~15–30 mins quick rush',
      },
      {
        metric: 'Seat & Mat Stain Cleaner',
        bailey: 'Included in £15 clean',
        concept: 'Paid optional extra',
        dmValets: 'Only in £160+ package',
        justCarCare: 'High-ticket studio tier',
        stanley: 'Quick dry hoover only',
        pelton: 'Quick dry hoover only',
      },
      {
        metric: '5-Seat SUV Price',
        bailey: '£0 extra (same flat fee)',
        concept: '+£10 to £20 size surcharge',
        dmValets: 'Commercial package rate',
        justCarCare: 'Sized studio quote',
        stanley: 'Higher 4x4 / SUV price',
        pelton: 'Higher 4x4 / SUV price',
      },
      {
        metric: 'Travel & Waiting',
        bailey: 'None — done on your drive',
        concept: 'Mobile van or Newcastle trip',
        dmValets: 'Mobile van schedule',
        justCarCare: 'Drive to Washington & drop off',
        stanley: 'Drive to Chester Rd & queue',
        pelton: 'Drive to Front St & queue',
      },
      {
        metric: 'Your Car Keys',
        bailey: 'Stay safely indoors with you',
        concept: 'Handed over for work',
        dmValets: 'Handed to valeter',
        justCarCare: 'Left at Washington unit',
        stanley: 'Handed to bay staff',
        pelton: 'Handed to bay staff',
      },
      {
        metric: 'Booking & Payment',
        bailey: 'Book online · Pay in-app',
        concept: 'Commercial booking terms',
        dmValets: 'Commercial booking terms',
        justCarCare: 'Workshop booking terms',
        stanley: 'Pay in queue on site',
        pelton: 'Pay in queue on site',
      },
    ],
    timelineKicker: 'How I Actually Spend 3 Hours (£15 Deep Clean)',
    timelineTitle: 'Where every minute goes vs. a 20-minute car wash',
    timelineSubtitle:
      'Here is why a full 180-minute clean gets results that a hurried forecourt bay simply cannot match.',
    timelineBaileyLabel: 'What I do',
    timelineRushLabel: 'What happens in a rush',
    timelineSteps: [
      {
        step: '01',
        timeRange: '0 – 15 mins',
        title: 'Walk-Around, Keep-Items Check & Floor Mat Pull-Out',
        myAction:
          'You keep your keys indoors and unlock the car. I confirm which items you want kept inside (cables, child seats, ice scrapers), clear loose rubbish, and lift out the mats.',
        elsewhere: 'Drive-in bays rush straight in with a wide hoover nozzle while shouting over the queue.',
      },
      {
        step: '02',
        timeRange: '15 – 60 mins',
        title: 'Deep Hair-and-Dust Vacuum + Soft-Brush Crevice Tool',
        myAction:
          'I work slowly across carpets, under seat edges, door pockets, cupholders, and boot lips, then switch to the soft brush attachment to pull trapped dust out of gear-stick and seat gaps.',
        elsewhere: 'A 5-minute quick sweep leaves grit down seat rails and dust stuck around switches.',
      },
      {
        step: '03',
        timeRange: '60 – 115 mins',
        title: 'Electric Seat & Floor Mat Stain Extraction (£15 Deep Clean)',
        myAction:
          'After treating fabric with upholstery spray and microfibre cloths, I run my electric seat cleaner over your seats and stained mats to pull out hidden spills, mud, and trapped smells.',
        elsewhere: 'Hand car washes skip wet extraction completely; pro detailers charge extra on top of £125–£160.',
      },
      {
        step: '04',
        timeRange: '115 – 165 mins',
        title: 'Dashboard, Electric Switches, Air Vents, Screen & Roof Lining',
        myAction:
          'Purdy & Figg goes onto a clean cloth (never sprayed onto buttons). Air vents get wiped slat-by-slat with glass spray on a cloth, screens get a separate lint-free glass polish, and roof linings are dusted gently with plain water first.',
        elsewhere: 'Quick washes mist glossy silicone straight over switches and leave streaks on screens.',
      },
      {
        step: '05',
        timeRange: '165 – 180 mins',
        title: 'Final Daylight Check & Spotless Handover',
        myAction:
          'I double-check pedals, door shuts, mats, and display glare in natural light, then knock on your door so you can inspect the spotless interior.',
        elsewhere: 'Bay workers wave the next car in behind you, or commercial detailers bill £125+ regardless.',
      },
    ],
    guaranteesKicker: 'Common-Sense Driveway Care',
    guaranteesTitle: 'Four simple reasons neighbours trust me with their car',
    guarantees: [
      {
        title: 'Your Keys Never Leave Your House',
        summary: 'Unlock the doors once · Keep your keys safely inside',
        details:
          'You never have to hand keys to staff at a roadside bay or leave your car at a Washington industrial unit. Your car stays parked on your own driveway the entire time.',
      },
      {
        title: 'Safe Around Buttons, Screens & Roof Fabric',
        summary: 'Never sprayed onto electrics · Dedicated lint-free glass cloths',
        details:
          'Spraying liquid directly at window switches or air vents risks electrical damage and stale mist blowing back out. I mist cleaner onto fresh microfibres first and use plain water on roof linings.',
      },
      {
        title: 'Quiet On-Foot Service (56–75 dB)',
        summary: 'No diesel van or petrol jet washers outside your gate',
        details:
          'I walk over on foot with a trolley along Abbotside Cl, Walden Cl & Leyburn Cl and use a regular electric hoover plugged into a convenient house or outdoor socket — about as loud as an ordinary home vacuum.',
      },
      {
        title: 'Why I Stay Local (3 Streets, Up to 5 Seats)',
        summary: '100% effort on local cars · Zero rushed travel between jobs',
        details:
          'Covering just three nearby closes and 5-seat passenger cars means I never have to cut corners or hurry through a clean to drive 20 minutes to another postcode.',
      },
    ],
  },
  searchBar: {
    placeholder: 'Search anything like Google (e.g. "£15 deep clean", "7 seater", "stains")...',
    submitButton: 'Search',
    emptyHint: 'Try asking Bailey’s AI Search',
    typingHintPrefix: 'Press Enter to ask AI about',
    popularHeading: 'Popular Google-style searches:',
    popularChips: [
      '£15 deep clean',
      '£10 vs £15 clean',
      'Are 7 seaters allowed?',
      'Stains & pet hair removal',
      'Which streets do you cover?',
      'Do you wash the outside?',
    ],
    aiOverviewTitle: 'AI Overview',
    aiLoadingLabel: 'Generating AI Overview...',
    peopleAlsoHeading: 'People also search for',
    organicDomainLabel: 'baileyscarcare.uk',
    blockedTitle: 'Search Blocked',
    blockedHeadline: 'Search blocked due to inappropriate content',
    blockedBody:
      "Please keep your searches respectful and related to Bailey's car interior cleaning service ® services, prices, or booking details.",
    blockedOkButton: 'OK',
  },
  bookingFlow: {
    step1Title: '1. Which street do you live on?',
    otherStreetLabel: 'A different street',
    otherStreetSorryPrefix: 'Sorry: I am 12 and bring my hoover on foot, so I only clean cars on',
    step2TitlePrefix: '2. Agree to my',
    agreeAllLabel: 'Agree to all',
    step3Title: '3. Monzo.me Payment, Confirmation & No-Refund Policy',
    cashAgreementText:
      'I agree to pay the selected price (£10 or £15) via Bailey’s Monzo.me link shown on the app right after booking. I understand my booking is NOT officially confirmed (and my appointment won’t work) until Bailey confirms my payment, and payments are strictly non-refundable if I cancel.',
    step4Title: 'Pick your clean, date & time',
    submitButtonLabel: 'Confirm Slot & Go to Monzo Pay',
    confirmedBadge: 'Booked',
    screenshotDoneTitle: 'Screenshot Saved — You Are All Set!',
    screenshotDoneBody:
      'Great job! Keep that screenshot handy so you know your exact date, time, reference code, and Client Log In details.',
    screenshotConfirmButton: "I've Taken a Screenshot! ✓",
    screenshotConfirmedButton: 'Screenshot Taken ✓',
    downloadPassButton: 'Download Booking Pass (PNG)',
    popConfettiButton: 'Pop Confetti Again!',
    bookAnotherButton: 'Book Another Car',
    dayOfChecklistLine:
      'Day-of checklist: Remove personal items · Park off road · Handbrake on · Leave car unlocked & keep keys indoors',
    notifyOwnerTitle: 'Message Bailey straight away (no sign-up)',
    prepChecklist: [
      {
        id: 'items',
        label: 'Remove personal items & rubbish',
        detail:
          'Tell Bailey in your booking notes which car items (cables, child seats) to leave inside.',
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
        id: 'monzo',
        label: 'Payment confirmed by Bailey',
        detail:
          'Your appointment is NOT officially confirmed (and will not go ahead) until Bailey confirms your payment and sends your confirmation email.',
      },
    ],
  },
  monzoPayment: {
    monzoMeInput: 'https://monzo.me/payment-link/ddyoycemjsbu7jwf6a2qne7e72v22zi',
    bankAccountName: 'Bailey Smith',
    bankSortCode: '',
    bankAccountNumber: '',
    bankName: '',
    enableBankTransferFallback: true,
    payeeDisplayName: 'Bailey',
    checkoutTitle: 'Pay via Monzo.me',
    checkoutInstructions:
      'Your time slot is temporarily held while waiting for payment verification. Tap the Monzo.me button below to send £10 or £15 with your pre-filled reference, then click "I\'ve Paid via Monzo.me — Notify Bailey to Confirm". Remember: your appointment is NOT officially confirmed (and won’t work) until Bailey clicks Confirm Paid and sends your official confirmation email.',
    payButtonLabel: 'Pay via Monzo.me',
    fallbackPendingNotice:
      'Bailey has not added his Monzo.me link in Owner Log In yet. Copy your reference below and email or message Bailey on Telegram to get his Monzo.me link — then click "I\'ve Paid via Monzo.me — Notify Bailey to Confirm" once sent.',
    confirmPaidButtonLabel: "I've Paid via Monzo.me — Notify Bailey to Confirm",
    pendingPassTitle: 'Slot Held — Not Officially Confirmed Yet',
    unconfirmedWarningTitle: 'Important: Your appointment will NOT work until Bailey confirms payment',
    unconfirmedWarningBody:
      'Submitting this booking does NOT make your appointment official yet. Unless Bailey confirms your payment has happened, your appointment won’t go ahead. Once Bailey confirms receipt, you will receive an official confirmation email at the email address you gave when booking.',
    noRefundWarning:
      'No-refund policy: You can still cancel your booking anytime to reopen the slot, but once paid, payments are non-refundable.',
    awaitingConfirmBadge: 'Not Confirmed Yet — Waiting for Bailey',
    paidBadge: 'Paid & Officially Confirmed',
    clientConfirmEmailSubject: '✅ Payment & Booking Confirmed! — {service} ({date} at {startTime})',
    clientConfirmEmailNote:
      'Great news! Bailey has confirmed receipt of your payment, so your car interior clean appointment is now officially confirmed and ready to go ahead.',
    ownerConfirmEmailSubject: '✅ BOOKING CONFIRMED (PAID £{price}): {name} — {date} at {startTime}',
    ownerConfirmEmailNote:
      'You confirmed payment for {name} (Ref {ref}). This appointment is now officially confirmed in your calendar and a confirmation email has been dispatched to the client.',
    postServiceEmailSubject: 'How did Bailey do? Leave a review!',
    postServiceEmailNote:
      'Thank you for booking your car interior clean! Bailey hopes your car is looking super fresh. How did it go, and is there anything Bailey could improve? You can reply directly to this email with your thoughts, or leave a review on the website so everyone can see!',
    clientCustomizeButtonLabel: 'Customise Look',
  },
  emailSchedule: {
    clientBookedEnabled: true,
    clientBookedDelayMinutes: 0,
    paymentReminderEnabled: false,
    paymentReminderDelayMinutes: 60,
    clientConfirmEnabled: true,
    clientConfirmDelayMinutes: 0,
    preServiceReminderEnabled: false,
    preServiceReminderMinutesBefore: 120,
    postServiceEmailEnabled: false,
    postServiceDelayMinutes: 120,
  },
  emailCustomization: {
    headerKicker: "BAILEY'S HOLIDAY CAR VALETING",
    headerBrandName: "Bailey's car interior cleaning service ®",
    headerTagline:
      'Personally cleaned by Bailey (Age 12) · Leyburn Close, Abbotside Close & Walden Close',
    accentColorHex: '#0369a1',
    headerBgHex: '#0f172a',
    showLogo: true,
    showHeroBanner: true,
    showFeatureBanner: true,
    showChecklistCard: true,
    footerBrandLine: "Bailey's car interior cleaning service ®",
    footerSubtext:
      'Urpeth Estate, County Durham, UK · Solely covering Leyburn Close, Abbotside Close & Walden Close (cars up to 5 seats).',
    footerPolicyNote:
      'Non-refundable policy: slots can be reopened anytime in Client Log In, but online payments once made are non-refundable.',
    confirmBadgeText: 'Paid & Officially Confirmed',
    confirmCtaLabel: 'View Confirmed Booking Pass',
    confirmSignOff: 'Thank you!',
    rescheduleBadgeText: 'Appointment Rescheduled',
    clientRescheduleSubject: '🗓️ Appointment Rescheduled! — {service} ({date} at {startTime})',
    clientRescheduleIntro:
      'Your car interior clean appointment with {businessName} has been successfully rescheduled.',
    clientRescheduleNote:
      'Need to view or manage your booking? Use Client Log In anytime with your booking email and phone number.',
    ownerRescheduleSubject: '🗓️ Appointment Rescheduled: {name} ({date} at {startTime})',
    ownerRescheduleIntro:
      'Hi Bailey! A booking has been rescheduled by the client from {oldDate} at {oldStartTime} to {date} at {startTime}.',
    ownerRescheduleNote: 'Your calendar has been automatically updated.',
  },
  quizConfig: {
    analyzeWaitMs: 4500,
    analyzingMessages: [
      'Checking your vehicle seat limit (max 5 seats)...',
      'Measuring stain, crumb & pet hair level...',
      'Scoring boot mess, sticky spills & cabin build-up...',
      'Checking street coverage & driveway readiness...',
      'Matching you with Bailey’s best cleaning package...',
    ],
    questions: [
      {
        id: 'vehicle',
        stepTitle: 'Vehicle Size',
        prompt: 'How many seats does your car have?',
        helper:
          'Bailey walks with his hoover and trolley, so he sets a strict seat limit for every booking.',
        options: [
          {
            value: 'up-to-5',
            label: '2 to 5 seats (Standard car or 5-seat SUV)',
            hint: 'Hatchback, saloon, estate, city car, or 5-seater crossover/SUV.',
            points: 0,
          },
          {
            value: 'over-5',
            label: '6, 7, 8 or 9 seats (MPV or 7-seater SUV)',
            hint: 'Larger family carriers with a third row of seats.',
            points: 0,
          },
          {
            value: 'van',
            label: 'Commercial van or work vehicle',
            hint: 'Work vans, pickup trucks, or trade vehicles.',
            points: 0,
          },
        ],
      },
      {
        id: 'seatsMats',
        stepTitle: 'Seats & Floor Mats',
        prompt: 'What condition are your seats and floor mats in right now?',
        helper: 'This helps decide whether you need Bailey’s electric stain extraction cleaner.',
        options: [
          {
            value: 'light',
            label: 'Pretty clean — just light dust or dry crumbs',
            hint: 'No muddy patches, drink marks, or stubborn stains.',
            points: 0,
          },
          {
            value: 'moderate',
            label: 'Some muddy footprints, drink marks, or scuffs',
            hint: 'A few visible marks on seats or mats that need extra attention.',
            points: 2,
          },
          {
            value: 'heavy',
            label: 'Heavy stains, sticky spills, or trapped pet hair',
            hint: 'Needs deep extraction with the electric seat & mat cleaner.',
            points: 4,
          },
        ],
      },
      {
        id: 'dustGaps',
        stepTitle: 'Dashboard, Vents & Gaps',
        prompt: 'How dusty are your dashboard, screen, air vents, and tight gaps?',
        helper:
          'The 180-minute clean includes soft-brush vacuuming into vents, rails, and tight pockets.',
        options: [
          {
            value: 'minimal',
            label: 'Only light fingerprints and surface dust',
            hint: 'A quick microfibre wipe and normal vacuum will sort it.',
            points: 0,
          },
          {
            value: 'dusty',
            label: 'Noticeable dust in air vents & smudges on the screen',
            hint: 'Could benefit from careful slat-by-slat vent and screen cleaning.',
            points: 1,
          },
          {
            value: 'caked',
            label: 'Lots of crumbs stuck in tight crevices, cupholders & seat rails',
            hint: 'Needs Bailey’s soft brush vacuum attachment and an extra hour.',
            points: 3,
          },
        ],
      },
      {
        id: 'passengers',
        stepTitle: 'Daily Driving',
        prompt: 'Who usually rides inside your car each week?',
        helper: 'Kids, pets, and snacks quickly hide crumbs underneath mats and seat seams.',
        options: [
          {
            value: 'calm',
            label: 'Mostly calm commutes with no mess',
            hint: 'Rarely eat or carry muddy boots inside.',
            points: 0,
          },
          {
            value: 'busy',
            label: 'School runs, takeaway coffees, or weekend trips',
            hint: 'Regular everyday crumbs and footwell grit.',
            points: 2,
          },
          {
            value: 'messy',
            label: 'Young kids, muddy dogs, or messy passengers!',
            hint: 'Guaranteed hidden crumbs, hair, and marks to lift out.',
            points: 3,
          },
        ],
      },
      {
        id: 'bootLuggage',
        stepTitle: 'Boot & Back Area',
        prompt: 'How messy is your car boot or rear luggage space?',
        helper: 'Prams, shopping bags, muddy wellies, and sports gear quickly trap grit in boot carpets.',
        options: [
          {
            value: 'clean-boot',
            label: 'Empty & tidy — just light dust',
            hint: 'Nothing damp or muddy sitting in the boot.',
            points: 0,
          },
          {
            value: 'bits-crumbs',
            label: 'Some shopping crumbs, dry leaves, or gravel',
            hint: 'Needs a slow hoover across the boot carpet and corners.',
            points: 1,
          },
          {
            value: 'mud-hair',
            label: 'Muddy gear, pet hair, or damp marks in the boot',
            hint: 'Benefits from deep brush vacuuming and extra stain care.',
            points: 3,
          },
        ],
      },
      {
        id: 'drinksSpills',
        stepTitle: 'Cupholders & Spills',
        prompt: 'Are there any sticky cupholders, spilt drinks, or dried food marks?',
        helper: 'Sticky rings and dried drink splashes take extra time with cloths and targeted cleaner.',
        options: [
          {
            value: 'none',
            label: 'No sticky spills — just normal dry dust',
            hint: 'A quick Purdy & Figg cloth wipe will freshen it right up.',
            points: 0,
          },
          {
            value: 'a-few',
            label: 'A couple of sticky cupholders or door pocket marks',
            hint: 'Door bins and centre console need extra wiping.',
            points: 1,
          },
          {
            value: 'lots',
            label: 'Dried juice, coffee splashes, or sticky seat fabric',
            hint: 'Needs deep soaking and electric extraction on affected fabric.',
            points: 3,
          },
        ],
      },
      {
        id: 'petsHair',
        stepTitle: 'Pets & Fur',
        prompt: 'Do dogs or furry pets ever travel inside your car?',
        helper: 'Pet hair weaves deep into seat fabric and floor carpets and needs extra vacuum passes.',
        options: [
          {
            value: 'no-pets',
            label: 'No pets travel in this car',
            hint: 'Zero pet hair or paw prints to lift.',
            points: 0,
          },
          {
            value: 'occasional',
            label: 'Occasionally — a small dog or blanket-covered seat',
            hint: 'Some loose hairs around footwells and seat edges.',
            points: 2,
          },
          {
            value: 'regular-pets',
            label: 'Yes regularly — noticeable dog hair & muddy paw marks',
            hint: 'Definitely needs the 180-minute clean with extra brush vacuuming.',
            points: 3,
          },
        ],
      },
      {
        id: 'screensButtons',
        stepTitle: 'Screens & Glass',
        prompt: 'How do your touchscreen, steering wheel, and interior glass look?',
        helper: 'Bailey uses separate lint-free cloths and safe indirect sprays around buttons and displays.',
        options: [
          {
            value: 'light-marks',
            label: 'Just a few light smudges',
            hint: 'A quick careful wipe with microfibre glass cloth will sort it.',
            points: 0,
          },
          {
            value: 'greasy',
            label: 'Fingerprints on the screen & dusty steering buttons',
            hint: 'Needs careful multi-cloth detailing around switches and dials.',
            points: 1,
          },
          {
            value: 'hazy',
            label: 'Sticky marks, film, or hazy inside windscreen',
            hint: 'Needs full interior glass polish and careful Purdy & Figg wipe-down.',
            points: 2,
          },
        ],
      },
      {
        id: 'lastClean',
        stepTitle: 'Time Since Clean',
        prompt: 'Roughly how long has it been since your car’s last proper interior clean?',
        helper: 'Cars that haven’t been hoovered for months hide build-up down seat rails and under mats.',
        options: [
          {
            value: 'recent',
            label: 'Less than a month ago — just a quick tidy-up',
            hint: 'Maintenance clean to keep everything fresh.',
            points: 0,
          },
          {
            value: 'few-months',
            label: '1 to 4 months ago — due a proper refresh',
            hint: 'Standard everyday build-up in footwells and seats.',
            points: 1,
          },
          {
            value: 'long-time',
            label: '5+ months ago (or can’t remember!)',
            hint: 'Give Bailey the full 3 hours to restore every corner.',
            points: 3,
          },
        ],
      },
      {
        id: 'odometer',
        stepTitle: 'Mileage & Usage',
        prompt: 'Roughly how many miles does your car cover each month?',
        helper: 'High mileage cars collect road dust and footwell wear much faster.',
        options: [
          {
            value: 'low-miles',
            label: 'Under 300 miles — light local journeys',
            hint: 'Minimal wear and tear.',
            points: 0,
          },
          {
            value: 'med-miles',
            label: '300 to 1,000 miles — standard commuting',
            hint: 'Regular weekday driving.',
            points: 1,
          },
          {
            value: 'high-miles',
            label: '1,000+ miles — heavy motorway & daily travel',
            hint: 'Extra dust and grit in footwells.',
            points: 2,
          },
        ],
      },
      {
        id: 'sunroof',
        stepTitle: 'Glass Roof & Sunroof',
        prompt: 'Does your car feature a glass panoramic roof or sunroof?',
        helper: 'Glass roofs easily show fingerprints, bug splats, and pollen smudges from above.',
        options: [
          {
            value: 'no-glass',
            label: 'No glass roof — solid metal roof',
            hint: 'Standard ceiling lining.',
            points: 0,
          },
          {
            value: 'pano-clean',
            label: 'Glass roof — kept clean & smudge-free',
            hint: 'Only occasional light dust.',
            points: 0,
          },
          {
            value: 'pano-smudges',
            label: 'Glass roof — fingerprints, bird marks, or pollen haze',
            hint: 'Needs a careful interior glass polish.',
            points: 2,
          },
        ],
      },
      {
        id: 'childSeats',
        stepTitle: 'Child Seats & Isofix',
        prompt: 'Do you have child safety seats or Isofix bases installed?',
        helper: 'Child seats trap heaps of biscuit crumbs, toy bits, and juice drops underneath.',
        options: [
          {
            value: 'no-kids',
            label: 'No child seats fitted',
            hint: 'Rear seats are fully clear.',
            points: 0,
          },
          {
            value: 'one-seat',
            label: 'One child seat or booster seat',
            hint: 'Some crumbs trapped underneath.',
            points: 1,
          },
          {
            value: 'multiple-seats',
            label: 'Two or more child seats / baby seats',
            hint: 'Guaranteed hidden snack crumbs & sticky spots.',
            points: 3,
          },
        ],
      },
      {
        id: 'scuffs',
        stepTitle: 'Door Sills & Plastics',
        prompt: 'Are there scuff marks on your door sills or lower plastic panels?',
        helper: 'Shoes and boots frequently leave scuffs and mud marks on plastic door thresholds.',
        options: [
          {
            value: 'immaculate',
            label: 'Sills are clean and scuff-free',
            hint: 'No shoe marks on door plastics.',
            points: 0,
          },
          {
            value: 'light-scuffs',
            label: 'A few light scuff marks from shoes',
            hint: 'Easily wiped clean with Bailey’s microfibre cloths.',
            points: 1,
          },
          {
            value: 'heavy-scuffs',
            label: 'Deep shoe scuffs or mud-stained door panels',
            hint: 'Needs targeted plastic cleaner and detail brush.',
            points: 2,
          },
        ],
      },
      {
        id: 'weatherExposure',
        stepTitle: 'Parking Exposure',
        prompt: 'Where is your car usually parked when you are at home?',
        helper: 'Cars parked under trees or on busy roads collect sap, bird lime, and airborne dust.',
        options: [
          {
            value: 'garage',
            label: 'Inside a garage or secure carport',
            hint: 'Protected from outdoor debris.',
            points: 0,
          },
          {
            value: 'driveway',
            label: 'On an open driveway or private hardstanding',
            hint: 'Normal exposure to weather and dust.',
            points: 1,
          },
          {
            value: 'street-tree',
            label: 'Parked under trees or on an open street',
            hint: 'Subject to falling leaves, tree sap, and pollen.',
            points: 2,
          },
        ],
      },
      {
        id: 'street',
        stepTitle: 'Your Street',
        prompt: 'Do you live on Abbotside Close, Walden Close, or Leyburn Close?',
        helper:
          'Bailey brings everything on foot in Urpeth Estate, UK, so only these 3 streets are covered.',
        options: [
          {
            value: 'eligible-street',
            label: 'Yes — I live on one of the covered streets',
            hint: 'Right inside Bailey’s walking area in Urpeth Estate, UK.',
            points: 0,
          },
          {
            value: 'other-street',
            label: 'No — I live on a different street',
            hint: 'Outside the covered walking streets.',
            points: 0,
          },
        ],
      },
      {
        id: 'rulesReady',
        stepTitle: 'Driveway Setup',
        prompt: 'Can your car be parked off-road with keys kept indoors & a plug socket ready?',
        helper:
          'Bailey needs an outdoor or indoor socket for his extension cord, handbrake on, and personal items removed.',
        options: [
          {
            value: 'ready',
            label: 'Yes — driveway, handbrake, keys indoors & socket all sorted',
            hint: 'Ready to breeze through the house rules when booking.',
            points: 0,
          },
          {
            value: 'check-rules',
            label: 'Not sure yet — I want to read the house rules first',
            hint: 'Best to check all requirements before picking a time slot.',
            points: 0,
          },
        ],
      },
    ],
  },
  seasonalCare: {
    enabled: true,
    kicker: 'Year-Round Cabin Care',
    sectionTitle: 'Seasonal Car Care',
    sectionSubtitle:
      'Simple habits for every season to protect your seats, floor mats, vents, and dashboard between driveway cleans.',
    ctaButtonText: 'Book a Driveway Clean',
    tips: [
      {
        id: 'spring',
        seasonName: 'Spring',
        monthsLabel: 'Mar – May',
        tipTitle: 'Pollen & Vent Dust Clear-Out',
        tipSummary:
          'Spring tree pollen drifts inside air vents, dashboard seams, and fabric seats. Lifting floor mats and wiping air slats keeps hayfever dust from circulating.',
        quickAction: 'Wipe air vents & door rubbers with a dry microfibre cloth weekly',
        recommendedPackageId: '120',
      },
      {
        id: 'summer',
        seasonName: 'Summer',
        monthsLabel: 'Jun – Aug',
        tipTitle: 'Summer Interior Cooling',
        tipSummary:
          'Pop up a folding windscreen sunshade when parked to cool cabin plastics and prevent dashboard fade. Blot suncream or sticky drink splashes early before sunlight sets them.',
        quickAction: 'Use a sunshade when parked & wipe sticky spills before they bake',
        recommendedPackageId: '180',
      },
      {
        id: 'autumn',
        seasonName: 'Autumn',
        monthsLabel: 'Sep – Nov',
        tipTitle: 'Wet Leaf & Mud Guard',
        tipSummary:
          'Damp fallen leaves gather in door shuts and carry muddy grit straight into carpets. Shaking mats out after rainy school runs stops damp smells taking hold.',
        quickAction: 'Clear leaves from door hinges & dry damp floor mats after rain',
        recommendedPackageId: '180',
      },
      {
        id: 'winter',
        seasonName: 'Winter',
        monthsLabel: 'Dec – Feb',
        tipTitle: 'Winter Salt Protection',
        tipSummary:
          'Gritted roads track white salt crystals onto footwell carpets that stiffen fibres fast. Knock boots clean before stepping in and extract salt rings before they harden.',
        quickAction: 'Tap snowy grit off shoes & lift white salt marks early',
        recommendedPackageId: '180',
      },
    ],
  },
  pageTitles: {
    services: 'What I Clean',
    whyChooseMe: 'Why Choose Me',
    gallery: 'Before & After Photos',
    rules: 'Rules & Service Area',
    faq: 'FAQs',
    reviews: 'Client Reviews',
    weather: 'Current Weather',
    carType: 'Check Your Car Type',
    quiz: 'Self-Assessment Quiz',
    book: 'Book a Clean',
    manageBooking: 'Manage Your Booking',
    clientLogin: 'Client Log In',
    ownerLogin: 'Owner Log In',
    legal: 'Legal Notice',
    websiteCode: 'Website Code',
    websiteMadeWith: 'Website Made With',
  },
};

function sanitizeSubtitle(text: string): string {
  if (/£5\b/i.test(text) || /£10 deep/i.test(text) || /£10 tidy/i.test(text)) {
    return 'Pick the quick £10 tidy or the full £15 deep clean with stain removal.';
  }
  return text;
}

function str(val: unknown, fallback: string, min: number, max: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (trimmed.length < min) return fallback;
  return trimmed.slice(0, max);
}

function optionalStr(val: unknown, fallback: string, max: number): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, max);
}

function upgradeLegacyBrand(val: string, fallback: string): string {
  const normalized = val.trim().toLowerCase().replace(/[’']/g, "'");
  if (
    normalized === "bailey's car care" ||
    normalized === "bailey's car interior cleaning" ||
    normalized === "bailey's car interior cleaning service®" ||
    normalized === "hey there! welcome to bailey's car care"
  ) {
    return fallback;
  }
  return val;
}

export function normalizeSiteContent(raw?: unknown): SiteContent {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SITE_CONTENT;

  const rawContact =
    input.contact && typeof input.contact === 'object'
      ? (input.contact as Record<string, unknown>)
      : {};

  const telegramHandle = str(rawContact.telegramHandle, d.contact.telegramHandle, 2, 50);

  const contact: SiteContactContent = {
    email: str(rawContact.email, d.contact.email, 5, 100),
    telegramHandle,
    telegramUrl: str(
      rawContact.telegramUrl,
      telegramHandle.startsWith('@')
        ? `https://t.me/${telegramHandle}`
        : `https://t.me/@${telegramHandle.replace(/^@/, '')}`,
      8,
      120,
    ),
    phoneDisplay: '',
    phoneHref: '',
  };

  const rawPromiseCards = Array.isArray(input.promiseCards)
    ? input.promiseCards
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 6)
        .map((c, idx) => {
          const cardId = str(c.id, `card-${idx + 1}`, 1, 30);
          const rawValue = str(c.value, d.promiseCards[idx]?.value || 'Info', 1, 50);
          const rawLabel = str(c.label, d.promiseCards[idx]?.label || 'Detail', 1, 100);
          const isLegacyBookedCard =
            Boolean(c.useLiveBookingsCount) ||
            (cardId === 'booked' &&
              (/booked/i.test(rawLabel) ||
                /cars?/i.test(rawValue) ||
                /cash/i.test(rawLabel) ||
                /no deposit/i.test(rawValue) ||
                /apple pay/i.test(rawLabel) ||
                /card/i.test(rawLabel) ||
                /bank/i.test(rawLabel)));
          const isLegacyPriceCard = cardId === 'price' && /cash/i.test(rawLabel);
          return {
            id: cardId,
            value: isLegacyBookedCard ? 'Monzo.me' : rawValue,
            label: isLegacyBookedCard
              ? 'Easy online pay link'
              : isLegacyPriceCard
              ? 'Easy in-app online payment'
              : rawLabel,
            useLiveBookingsCount: false,
          };
        })
    : [];

  const promiseCards =
    rawPromiseCards.length > 0
      ? rawPromiseCards
      : d.promiseCards.map((c) => ({ ...c }));

  const rawStreets = Array.isArray(input.streets)
    ? input.streets
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 10)
        .map((s, idx) => {
          const fallback = d.streets[idx] ?? d.streets[0];
          const name = str(s.name, fallback.name, 2, 60);
          return {
            id: str(s.id, `street-${idx + 1}`, 1, 40)
              .toLowerCase()
              .replace(/[^a-z0-9_-]/g, '-'),
            name,
            shortName: str(s.shortName, name.slice(0, 20), 2, 30),
            estate: str(s.estate, fallback.estate, 2, 120),
            lat: typeof s.lat === 'number' && Number.isFinite(s.lat) ? s.lat : fallback.lat,
            lng: typeof s.lng === 'number' && Number.isFinite(s.lng) ? s.lng : fallback.lng,
            postcodeArea: str(s.postcodeArea, fallback.postcodeArea, 2, 20),
            description: str(s.description, fallback.description, 2, 200),
          };
        })
    : [];

  const streets = rawStreets.length > 0 ? rawStreets : d.streets.map((s) => ({ ...s }));

  const rawPackages = Array.isArray(input.packages)
    ? input.packages.filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
    : [];

  const packages: ServicePackage[] = (['120', '180'] as const).map((pkgId, idx) => {
    const fallback = d.packages[idx];
    const match =
      rawPackages.find((p) => p.id === pkgId) ?? rawPackages[idx] ?? ({} as Record<string, unknown>);
    const priceRaw = Number(match.priceGBP);
    const priceGBP =
      Number.isFinite(priceRaw) && priceRaw >= 0 && priceRaw <= 500
        ? Math.round(priceRaw)
        : fallback.priceGBP;
    const durationRaw = Number(match.durationMinutes);
    const durationMinutes =
      Number.isFinite(durationRaw) && durationRaw >= 30 && durationRaw <= 480
        ? Math.round(durationRaw)
        : fallback.durationMinutes;

    const highlights = Array.isArray(match.highlights)
      ? match.highlights
          .filter((h): h is string => typeof h === 'string' && h.trim().length > 0)
          .map((h) => h.trim().slice(0, 220))
          .slice(0, 10)
      : [...fallback.highlights];

    const limitations = Array.isArray(match.limitations)
      ? match.limitations
          .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
          .map((l) => l.trim().slice(0, 220))
          .slice(0, 10)
      : fallback.limitations
      ? [...fallback.limitations]
      : [];

    return {
      id: pkgId,
      name: str(match.name, fallback.name, 2, 80),
      tierLabel: str(match.tierLabel, fallback.tierLabel, 2, 60),
      durationMinutes,
      priceGBP,
      shortTitle: str(match.shortTitle, fallback.shortTitle, 2, 50),
      summary: str(match.summary, fallback.summary, 5, 500),
      electricSeatCleaner:
        typeof match.electricSeatCleaner === 'boolean'
          ? match.electricSeatCleaner
          : fallback.electricSeatCleaner,
      highlights: highlights.length > 0 ? highlights : [...fallback.highlights],
      limitations,
    };
  });

  const comparisonRows: ComparisonRowContent[] = Array.isArray(input.comparisonRows)
    ? input.comparisonRows
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .slice(0, 25)
        .map((r, idx) => {
          const fb = d.comparisonRows[idx] ?? d.comparisonRows[0];
          let basic = str(r.basic, fb.basic, 1, 140);
          let deep = str(r.deep, fb.deep, 1, 140);
          let feature = str(r.feature, fb.feature, 1, 140);
          if (/cash price/i.test(feature) || /online monzo price/i.test(feature)) {
            feature = 'Online price';
            basic = `£${packages[0].priceGBP} online`;
            deep = `£${packages[1].priceGBP} online`;
          } else if (/\bcash\b/i.test(basic) || /\bcash\b/i.test(deep) || /\bvia monzo\b/i.test(basic) || /\bvia monzo\b/i.test(deep)) {
            basic = basic.replace(/\bcash\b|\bvia monzo\b/gi, 'online');
            deep = deep.replace(/\bcash\b|\bvia monzo\b/gi, 'online');
          }
          return { feature, basic, deep };
        })
    : d.comparisonRows.map((r) => ({ ...r }));

  const interiorZones: ZoneDetail[] = Array.isArray(input.interiorZones)
    ? input.interiorZones
        .filter((z): z is Record<string, unknown> => Boolean(z && typeof z === 'object'))
        .slice(0, 20)
        .map((z, idx) => {
          const fb = d.interiorZones[idx] ?? d.interiorZones[0];
          return {
            id: str(z.id, fb?.id || `zone-${idx + 1}`, 1, 40),
            name: str(z.name, fb?.name || `Zone ${idx + 1}`, 2, 100),
            clean120: str(z.clean120, fb?.clean120 || 'Standard vacuum and surface wipe.', 2, 600),
            clean180: str(z.clean180, fb?.clean180 || 'Deep clean with targeted brush and cleaner.', 2, 600),
            careNote: str(z.careNote, fb?.careNote || 'Safe on car interior materials.', 2, 450),
          };
        })
    : d.interiorZones.map((z) => ({ ...z }));

  const rawRules = Array.isArray(input.houseRules)
    ? input.houseRules
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .slice(0, 15)
        .map((r, idx) => {
          const fb = d.houseRules[idx] ?? d.houseRules[0];
          return {
            number: String(idx + 1).padStart(2, '0'),
            title: str(r.title, fb.title, 2, 100),
            detail: str(r.detail, fb.detail, 5, 450),
            shortConsent: str(r.shortConsent, fb.shortConsent, 5, 220),
          };
        })
    : [];

  const houseRules =
    rawRules.length > 0 ? rawRules : d.houseRules.map((r) => ({ ...r }));

  const baseFaqs: FaqItem[] = Array.isArray(input.faqs) && input.faqs.length > 0
    ? input.faqs
        .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
        .slice(0, 25)
        .map((f, idx) => {
          const fb = d.faqs[idx] ?? d.faqs[0];
          return {
            id: str(f.id, `faq-${idx + 1}`, 1, 50),
            question: str(f.question, fb.question, 3, 200),
            answer: str(f.answer, fb.answer, 5, 650),
          };
        })
    : d.faqs.map((f) => ({ ...f }));

  const existingFaqIds = new Set(baseFaqs.map((f) => f.id));
  const finalFaqs = [...baseFaqs];
  for (const defFaq of d.faqs) {
    if (!existingFaqIds.has(defFaq.id)) {
      finalFaqs.push({
        ...defFaq,
      });
    }
  }
  const faqs: FaqItem[] = finalFaqs;

  const rawStats = (input.experienceStats && typeof input.experienceStats === 'object'
    ? input.experienceStats
    : {}) as Record<string, unknown>;
  const rawAge = Number(rawStats.age);
  const rawCars = Number(rawStats.carsCleanedCount);

  const experienceStats: ExperienceStatsContent = {
    age: Number.isFinite(rawAge) && rawAge >= 5 && rawAge <= 99 ? Math.round(rawAge) : d.experienceStats.age,
    season: str(rawStats.season, d.experienceStats.season, 2, 80),
    carsCleanedCount:
      Number.isFinite(rawCars) && rawCars >= 0 && rawCars <= 10000
        ? Math.round(rawCars)
        : d.experienceStats.carsCleanedCount,
    satisfactionRate: str(rawStats.satisfactionRate, d.experienceStats.satisfactionRate, 2, 60),
    experienceBio: str(rawStats.experienceBio, d.experienceStats.experienceBio, 5, 600),
  };

  const rawBanner = (input.announcementBanner && typeof input.announcementBanner === 'object'
    ? input.announcementBanner
    : {}) as Record<string, unknown>;

  const announcementBanner: AnnouncementBannerContent = {
    enabled: typeof rawBanner.enabled === 'boolean' ? rawBanner.enabled : d.announcementBanner.enabled,
    text: str(rawBanner.text, d.announcementBanner.text, 3, 300),
    badgeText: str(rawBanner.badgeText, d.announcementBanner.badgeText, 2, 40),
    linkText: str(rawBanner.linkText, d.announcementBanner.linkText, 1, 40),
    linkPage: str(rawBanner.linkPage, d.announcementBanner.linkPage, 1, 30),
  };

  const galleryShowcases: GalleryShowcaseItem[] = Array.isArray(input.galleryShowcases)
    ? input.galleryShowcases
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 10)
        .map((s, idx) => {
          const fb = d.galleryShowcases[idx] ?? d.galleryShowcases[0];
          return {
            id: str(s.id, fb?.id || `showcase-${idx + 1}`, 1, 40),
            label: str(s.label, fb?.label || `Area ${idx + 1}`, 2, 60),
            title: str(s.title, fb?.title || 'Detail Clean', 2, 100),
            beforeAlt: str(s.beforeAlt, fb?.beforeAlt || 'Before cleaning', 2, 250),
            afterAlt: str(s.afterAlt, fb?.afterAlt || 'After cleaning', 2, 250),
            beforeImageUrl: optionalStr(s.beforeImageUrl, '', 500),
            afterImageUrl: optionalStr(s.afterImageUrl, '', 500),
            durationTag: str(s.durationTag, fb?.durationTag || '180 mins (£15)', 2, 40),
          };
        })
    : d.galleryShowcases.map((s) => ({ ...s }));

  const rawLegal = (input.legalTerms && typeof input.legalTerms === 'object'
    ? input.legalTerms
    : {}) as Record<string, unknown>;

  const legalTerms: LegalTermsContent = {
    heading1: str(rawLegal.heading1, d.legalTerms.heading1, 2, 120),
    generalInfo: str(rawLegal.generalInfo, d.legalTerms.generalInfo, 5, 1000),
    heading2: str(rawLegal.heading2, d.legalTerms.heading2, 2, 120),
    vehicleLimitations: str(rawLegal.vehicleLimitations, d.legalTerms.vehicleLimitations, 5, 1000),
    heading3: str(rawLegal.heading3, d.legalTerms.heading3, 2, 120),
    paymentTerms:
      /stripe|uk bank transfer|sort code|account number|under 16s/i.test(
        typeof rawLegal.paymentTerms === 'string' ? rawLegal.paymentTerms : '',
      )
        ? d.legalTerms.paymentTerms
        : str(rawLegal.paymentTerms, d.legalTerms.paymentTerms, 5, 1000),
    heading4: str(rawLegal.heading4, d.legalTerms.heading4, 2, 120),
    drivewayLiability: str(rawLegal.drivewayLiability, d.legalTerms.drivewayLiability, 5, 1000),
    heading5: str(rawLegal.heading5, d.legalTerms.heading5, 2, 120),
    cancellationPolicy: str(rawLegal.cancellationPolicy, d.legalTerms.cancellationPolicy, 5, 1000),
    heading6: str(rawLegal.heading6, d.legalTerms.heading6, 2, 120),
    weatherPolicy: str(rawLegal.weatherPolicy, d.legalTerms.weatherPolicy, 5, 1000),
    heading7: str(rawLegal.heading7, d.legalTerms.heading7, 2, 120),
    governingLaw: str(rawLegal.governingLaw, d.legalTerms.governingLaw, 5, 500),
    copyrightText: str(rawLegal.copyrightText, d.legalTerms.copyrightText, 1, 160),
  };

  const rawNav = (input.navLabels && typeof input.navLabels === 'object'
    ? input.navLabels
    : {}) as Record<string, unknown>;

  const navLabels: NavLabelsContent = {
    home: str(rawNav.home, d.navLabels.home, 1, 40),
    services: str(rawNav.services, d.navLabels.services, 1, 40),
    whyChooseMe: str(rawNav.whyChooseMe, d.navLabels.whyChooseMe, 1, 40),
    gallery: str(rawNav.gallery, d.navLabels.gallery, 1, 50),
    carType: str(rawNav.carType, d.navLabels.carType, 1, 40),
    quiz: str(rawNav.quiz, d.navLabels.quiz, 1, 40),
    weather: str(rawNav.weather, d.navLabels.weather, 1, 40),
    rules: str(rawNav.rules, d.navLabels.rules, 1, 40),
    faq: str(rawNav.faq, d.navLabels.faq, 1, 40),
    reviews: str(rawNav.reviews, d.navLabels.reviews, 1, 40),
    clientLogin: str(rawNav.clientLogin, d.navLabels.clientLogin, 1, 40),
    ownerLogin: str(rawNav.ownerLogin, d.navLabels.ownerLogin, 1, 40),
    legal: str(rawNav.legal, d.navLabels.legal, 1, 40),
    websiteCode: str(rawNav.websiteCode, d.navLabels.websiteCode, 1, 40),
    websiteMadeWith: str(rawNav.websiteMadeWith, d.navLabels.websiteMadeWith, 1, 40),
    bookCta: str(rawNav.bookCta, d.navLabels.bookCta, 1, 50),
    homeHeroPrimaryCta: str(rawNav.homeHeroPrimaryCta, d.navLabels.homeHeroPrimaryCta, 1, 60),
    homeHeroCarTypeCta: str(rawNav.homeHeroCarTypeCta, d.navLabels.homeHeroCarTypeCta, 1, 60),
    homeHeroServicesCta: str(rawNav.homeHeroServicesCta, d.navLabels.homeHeroServicesCta, 1, 60),
    shareButton: str(rawNav.shareButton, d.navLabels.shareButton, 1, 40),
    searchButton: str(rawNav.searchButton, d.navLabels.searchButton, 1, 40),
    volumeOnLabel: str(rawNav.volumeOnLabel, d.navLabels.volumeOnLabel, 1, 40),
    volumeOffLabel: str(rawNav.volumeOffLabel, d.navLabels.volumeOffLabel, 1, 40),
    darkModeLabel: str(rawNav.darkModeLabel, d.navLabels.darkModeLabel, 1, 40),
    lightModeLabel: str(rawNav.lightModeLabel, d.navLabels.lightModeLabel, 1, 40),
    footerShareLabel: str(rawNav.footerShareLabel, d.navLabels.footerShareLabel, 1, 60),
    footerRulesSuffix: optionalStr(rawNav.footerRulesSuffix, d.navLabels.footerRulesSuffix, 60),
    homeServicesQuizButton: str(rawNav.homeServicesQuizButton, d.navLabels.homeServicesQuizButton, 1, 100),
    homeServicesCompareLink: str(rawNav.homeServicesCompareLink, d.navLabels.homeServicesCompareLink, 1, 80),
    homePackageCtaPrefix: str(rawNav.homePackageCtaPrefix, d.navLabels.homePackageCtaPrefix, 1, 60),
    homeStreetsMaxSeatsSuffix: str(rawNav.homeStreetsMaxSeatsSuffix, d.navLabels.homeStreetsMaxSeatsSuffix, 1, 50),
    homeBottomRulesPrefix: str(rawNav.homeBottomRulesPrefix, d.navLabels.homeBottomRulesPrefix, 1, 40),
  };

  const rawHeaders = (input.pageHeaders && typeof input.pageHeaders === 'object'
    ? input.pageHeaders
    : {}) as Record<string, unknown>;

  const pageHeaders: PageHeadersContent = {
    servicesKicker: str(rawHeaders.servicesKicker, d.pageHeaders.servicesKicker, 2, 100),
    servicesComparisonTitle: str(rawHeaders.servicesComparisonTitle, d.pageHeaders.servicesComparisonTitle, 2, 100),
    servicesZonesTitle: str(rawHeaders.servicesZonesTitle, d.pageHeaders.servicesZonesTitle, 2, 120),
    servicesZonesSubtitle: str(rawHeaders.servicesZonesSubtitle, d.pageHeaders.servicesZonesSubtitle, 2, 300),
    servicesQuizButton: str(rawHeaders.servicesQuizButton, d.pageHeaders.servicesQuizButton, 2, 120),
    servicesTableColIncluded: str(rawHeaders.servicesTableColIncluded, d.pageHeaders.servicesTableColIncluded, 1, 80),
    servicesZonesExpandPrefix: str(rawHeaders.servicesZonesExpandPrefix, d.pageHeaders.servicesZonesExpandPrefix, 1, 50),
    servicesZonesCloseLabel: str(rawHeaders.servicesZonesCloseLabel, d.pageHeaders.servicesZonesCloseLabel, 1, 50),
    servicesZoneCareNotePrefix: str(rawHeaders.servicesZoneCareNotePrefix, d.pageHeaders.servicesZoneCareNotePrefix, 1, 50),
    galleryKicker: str(rawHeaders.galleryKicker, d.pageHeaders.galleryKicker, 1, 80),
    carTypeBadgePrefix: str(rawHeaders.carTypeBadgePrefix, d.pageHeaders.carTypeBadgePrefix, 2, 80),
    carTypeTitleStart: str(rawHeaders.carTypeTitleStart, d.pageHeaders.carTypeTitleStart, 1, 80),
    carTypeTitleHighlight: str(rawHeaders.carTypeTitleHighlight, d.pageHeaders.carTypeTitleHighlight, 1, 80),
    carTypeSubtitle: str(rawHeaders.carTypeSubtitle, d.pageHeaders.carTypeSubtitle, 5, 400),
    carTypeSeatWarningTitle: str(rawHeaders.carTypeSeatWarningTitle, d.pageHeaders.carTypeSeatWarningTitle, 2, 120),
    carTypeSeatWarningBody: str(rawHeaders.carTypeSeatWarningBody, d.pageHeaders.carTypeSeatWarningBody, 5, 400),
    carTypeSearchPlaceholder: str(rawHeaders.carTypeSearchPlaceholder, d.pageHeaders.carTypeSearchPlaceholder, 2, 140),
    carTypeCustomTitle: str(rawHeaders.carTypeCustomTitle, d.pageHeaders.carTypeCustomTitle, 2, 120),
    quizKicker: str(rawHeaders.quizKicker, d.pageHeaders.quizKicker, 2, 100),
    quizTitleStart: str(rawHeaders.quizTitleStart, d.pageHeaders.quizTitleStart, 1, 80),
    quizTitleHighlight: str(rawHeaders.quizTitleHighlight, d.pageHeaders.quizTitleHighlight, 1, 80),
    quizSubtitle: str(rawHeaders.quizSubtitle, d.pageHeaders.quizSubtitle, 5, 400),
    weatherKicker: str(rawHeaders.weatherKicker, d.pageHeaders.weatherKicker, 2, 100),
    weatherTitleStart: str(rawHeaders.weatherTitleStart, d.pageHeaders.weatherTitleStart, 1, 80),
    weatherTitleHighlight: str(rawHeaders.weatherTitleHighlight, d.pageHeaders.weatherTitleHighlight, 1, 80),
    weatherSubtitle: str(rawHeaders.weatherSubtitle, d.pageHeaders.weatherSubtitle, 5, 400),
    weatherRefreshButton: str(rawHeaders.weatherRefreshButton, d.pageHeaders.weatherRefreshButton, 1, 60),
    weatherGreatBadge: str(rawHeaders.weatherGreatBadge, d.pageHeaders.weatherGreatBadge, 1, 60),
    weatherOkayBadge: str(rawHeaders.weatherOkayBadge, d.pageHeaders.weatherOkayBadge, 1, 60),
    weatherWetBadge: str(rawHeaders.weatherWetBadge, d.pageHeaders.weatherWetBadge, 1, 60),
    weatherForecastTitle: str(rawHeaders.weatherForecastTitle, d.pageHeaders.weatherForecastTitle, 2, 100),
    weatherAutoRefreshNote: str(rawHeaders.weatherAutoRefreshNote, d.pageHeaders.weatherAutoRefreshNote, 2, 100),
    weatherMeteoPrompt: str(rawHeaders.weatherMeteoPrompt, d.pageHeaders.weatherMeteoPrompt, 2, 140),
    weatherMeteoUrl: str(rawHeaders.weatherMeteoUrl, d.pageHeaders.weatherMeteoUrl, 8, 200),
    weatherCtaTitle: str(rawHeaders.weatherCtaTitle, d.pageHeaders.weatherCtaTitle, 2, 140),
    weatherCtaSubtitle: str(rawHeaders.weatherCtaSubtitle, d.pageHeaders.weatherCtaSubtitle, 5, 300),
    rulesKicker: str(rawHeaders.rulesKicker, d.pageHeaders.rulesKicker, 2, 100),
    rulesTitleStart: str(rawHeaders.rulesTitleStart, d.pageHeaders.rulesTitleStart, 1, 80),
    rulesTitleHighlight: str(rawHeaders.rulesTitleHighlight, d.pageHeaders.rulesTitleHighlight, 1, 80),
    rulesSubtitle: str(rawHeaders.rulesSubtitle, d.pageHeaders.rulesSubtitle, 5, 400),
    rulesSeatWarningTitle: str(rawHeaders.rulesSeatWarningTitle, d.pageHeaders.rulesSeatWarningTitle, 2, 140),
    rulesSeatWarningBody: str(rawHeaders.rulesSeatWarningBody, d.pageHeaders.rulesSeatWarningBody, 5, 400),
    rulesListTitle: str(rawHeaders.rulesListTitle, d.pageHeaders.rulesListTitle, 2, 100),
    rulesListSubtitle: str(rawHeaders.rulesListSubtitle, d.pageHeaders.rulesListSubtitle, 5, 300),
    rulesContactTitle: str(rawHeaders.rulesContactTitle, d.pageHeaders.rulesContactTitle, 2, 100),
    rulesContactSubtitle: str(rawHeaders.rulesContactSubtitle, d.pageHeaders.rulesContactSubtitle, 2, 200),
    rulesGoToBookingButton: str(rawHeaders.rulesGoToBookingButton, d.pageHeaders.rulesGoToBookingButton, 1, 60),
    reviewsKicker: str(rawHeaders.reviewsKicker, d.pageHeaders.reviewsKicker, 2, 100),
    reviewsTitleStart: str(rawHeaders.reviewsTitleStart, d.pageHeaders.reviewsTitleStart, 1, 80),
    reviewsTitleHighlight: str(rawHeaders.reviewsTitleHighlight, d.pageHeaders.reviewsTitleHighlight, 1, 80),
    reviewsSubtitle: str(rawHeaders.reviewsSubtitle, d.pageHeaders.reviewsSubtitle, 5, 400),
    reviewsFormTitle: str(rawHeaders.reviewsFormTitle, d.pageHeaders.reviewsFormTitle, 2, 80),
    reviewsListTitle: str(rawHeaders.reviewsListTitle, d.pageHeaders.reviewsListTitle, 2, 80),
    reviewsNoCommentsText: str(rawHeaders.reviewsNoCommentsText, d.pageHeaders.reviewsNoCommentsText, 2, 100),
    reviewsSubmitButton: str(rawHeaders.reviewsSubmitButton, d.pageHeaders.reviewsSubmitButton, 1, 60),
    bookKicker: str(rawHeaders.bookKicker, d.pageHeaders.bookKicker, 2, 100),
    bookTitleStart: str(rawHeaders.bookTitleStart, d.pageHeaders.bookTitleStart, 1, 80),
    bookTitleHighlight: str(rawHeaders.bookTitleHighlight, d.pageHeaders.bookTitleHighlight, 1, 80),
    bookSubtitle: str(rawHeaders.bookSubtitle, d.pageHeaders.bookSubtitle, 5, 400),
    bookSeatWarningText: str(rawHeaders.bookSeatWarningText, d.pageHeaders.bookSeatWarningText, 5, 400),
    bookConfirmedTitle: str(rawHeaders.bookConfirmedTitle, d.pageHeaders.bookConfirmedTitle, 2, 100),
    bookScreenshotTitle: str(rawHeaders.bookScreenshotTitle, d.pageHeaders.bookScreenshotTitle, 2, 120),
    bookScreenshotBody: str(rawHeaders.bookScreenshotBody, d.pageHeaders.bookScreenshotBody, 5, 400),
    bookServiceAreaTitle: str(rawHeaders.bookServiceAreaTitle, d.pageHeaders.bookServiceAreaTitle, 2, 120),
    bookContactTitle: str(rawHeaders.bookContactTitle, d.pageHeaders.bookContactTitle, 2, 100),
    clientLoginKicker: str(rawHeaders.clientLoginKicker, d.pageHeaders.clientLoginKicker, 1, 80),
    clientLoginTitleStart: str(rawHeaders.clientLoginTitleStart, d.pageHeaders.clientLoginTitleStart, 1, 80),
    clientLoginTitleHighlight: str(rawHeaders.clientLoginTitleHighlight, d.pageHeaders.clientLoginTitleHighlight, 1, 80),
    clientLoginSubtitle: str(rawHeaders.clientLoginSubtitle, d.pageHeaders.clientLoginSubtitle, 5, 400),
    clientLoginButton: str(rawHeaders.clientLoginButton, d.pageHeaders.clientLoginButton, 1, 60),
    clientEditReviewsButton: str(rawHeaders.clientEditReviewsButton, d.pageHeaders.clientEditReviewsButton, 1, 60),
    clientDeleteReviewsButton: str(rawHeaders.clientDeleteReviewsButton, d.pageHeaders.clientDeleteReviewsButton, 1, 60),
    clientReviewsSectionTitle: str(rawHeaders.clientReviewsSectionTitle, d.pageHeaders.clientReviewsSectionTitle, 1, 80),
    manageBookingKicker: str(rawHeaders.manageBookingKicker, d.pageHeaders.manageBookingKicker, 1, 80),
    manageBookingTitleStart: str(rawHeaders.manageBookingTitleStart, d.pageHeaders.manageBookingTitleStart, 1, 80),
    manageBookingTitleHighlight: str(rawHeaders.manageBookingTitleHighlight, d.pageHeaders.manageBookingTitleHighlight, 1, 80),
    faqKicker: str(rawHeaders.faqKicker, d.pageHeaders.faqKicker, 2, 100),
    faqTitleStart: str(rawHeaders.faqTitleStart, d.pageHeaders.faqTitleStart, 1, 80),
    faqTitleHighlight: str(rawHeaders.faqTitleHighlight, d.pageHeaders.faqTitleHighlight, 1, 80),
    faqSubtitle: str(rawHeaders.faqSubtitle, d.pageHeaders.faqSubtitle, 5, 400),
    faqCardKicker: str(rawHeaders.faqCardKicker, d.pageHeaders.faqCardKicker, 2, 80),
    faqCardTitle: str(rawHeaders.faqCardTitle, d.pageHeaders.faqCardTitle, 2, 100),
    faqCardSubtitle: str(rawHeaders.faqCardSubtitle, d.pageHeaders.faqCardSubtitle, 2, 200),
    faqTapOpenLabel: str(rawHeaders.faqTapOpenLabel, d.pageHeaders.faqTapOpenLabel, 1, 40),
    faqTapCloseLabel: str(rawHeaders.faqTapCloseLabel, d.pageHeaders.faqTapCloseLabel, 1, 40),
    faqCtaTitle: str(rawHeaders.faqCtaTitle, d.pageHeaders.faqCtaTitle, 2, 120),
    faqCtaSubtitle: str(rawHeaders.faqCtaSubtitle, d.pageHeaders.faqCtaSubtitle, 5, 300),
    legalTitle: str(rawHeaders.legalTitle, d.pageHeaders.legalTitle, 2, 120),
    legalLastUpdatedLabel: str(rawHeaders.legalLastUpdatedLabel, d.pageHeaders.legalLastUpdatedLabel, 2, 80),
  };

  const rawPopups = (input.popups && typeof input.popups === 'object'
    ? input.popups
    : {}) as Record<string, unknown>;

  const popups: PopupsAndFooterContent = {
    motionKicker: str(rawPopups.motionKicker, d.popups.motionKicker, 2, 100),
    motionTitle: upgradeLegacyBrand(
      str(rawPopups.motionTitle, d.popups.motionTitle, 2, 120),
      d.popups.motionTitle,
    ),
    motionDesc: str(rawPopups.motionDesc, d.popups.motionDesc, 5, 300),
    motionBoxTitle: str(rawPopups.motionBoxTitle, d.popups.motionBoxTitle, 2, 140),
    motionBoxBody: str(rawPopups.motionBoxBody, d.popups.motionBoxBody, 5, 400),
    motionDeviceNote: str(rawPopups.motionDeviceNote, d.popups.motionDeviceNote, 5, 300),
    motionFullTitle: str(rawPopups.motionFullTitle, d.popups.motionFullTitle, 2, 100),
    motionFullDesc: str(rawPopups.motionFullDesc, d.popups.motionFullDesc, 5, 250),
    motionReducedTitle: str(rawPopups.motionReducedTitle, d.popups.motionReducedTitle, 2, 100),
    motionReducedDesc: str(rawPopups.motionReducedDesc, d.popups.motionReducedDesc, 5, 250),
    volumeKicker: str(rawPopups.volumeKicker, d.popups.volumeKicker, 2, 100),
    volumeTitle: str(rawPopups.volumeTitle, d.popups.volumeTitle, 2, 120),
    volumeDesc: str(rawPopups.volumeDesc, d.popups.volumeDesc, 5, 300),
    volumeBoxTitle: str(rawPopups.volumeBoxTitle, d.popups.volumeBoxTitle, 2, 140),
    volumeBoxBody: str(rawPopups.volumeBoxBody, d.popups.volumeBoxBody, 5, 400),
    volumeOnTitle: str(rawPopups.volumeOnTitle, d.popups.volumeOnTitle, 2, 60),
    volumeOnBadge: str(rawPopups.volumeOnBadge, d.popups.volumeOnBadge, 1, 40),
    volumeOnDesc: str(rawPopups.volumeOnDesc, d.popups.volumeOnDesc, 5, 250),
    volumeOffTitle: str(rawPopups.volumeOffTitle, d.popups.volumeOffTitle, 2, 60),
    volumeOffBadge: str(rawPopups.volumeOffBadge, d.popups.volumeOffBadge, 1, 40),
    volumeOffDesc: str(rawPopups.volumeOffDesc, d.popups.volumeOffDesc, 5, 250),
    shareModalTitlePrefix: str(rawPopups.shareModalTitlePrefix, d.popups.shareModalTitlePrefix, 1, 40),
    shareModalSubtitle: str(rawPopups.shareModalSubtitle, d.popups.shareModalSubtitle, 5, 300),
    shareCopyButton: str(rawPopups.shareCopyButton, d.popups.shareCopyButton, 1, 40),
    shareCopiedButton: str(rawPopups.shareCopiedButton, d.popups.shareCopiedButton, 1, 40),
    shareSocialHeading: str(rawPopups.shareSocialHeading, d.popups.shareSocialHeading, 2, 80),
    footerPagesHeading: str(rawPopups.footerPagesHeading, d.popups.footerPagesHeading, 1, 60),
    footerContactHeading: str(rawPopups.footerContactHeading, d.popups.footerContactHeading, 1, 60),
    footerTelegramPrefix: str(rawPopups.footerTelegramPrefix, d.popups.footerTelegramPrefix, 1, 40),
    footerPhonePrefix: optionalStr(rawPopups.footerPhonePrefix, '', 40),
    homeHeroImageAlt: str(rawPopups.homeHeroImageAlt, d.popups.homeHeroImageAlt, 2, 220),
    homeHeroImageCaption: str(rawPopups.homeHeroImageCaption, d.popups.homeHeroImageCaption, 2, 160),
    homeHeroSparkleTitle: str(rawPopups.homeHeroSparkleTitle, d.popups.homeHeroSparkleTitle, 1, 80),
    servicesHeroImageAlt: str(rawPopups.servicesHeroImageAlt, d.popups.servicesHeroImageAlt, 2, 220),
    servicesHeroImageCaption: str(rawPopups.servicesHeroImageCaption, d.popups.servicesHeroImageCaption, 2, 160),
    gallerySliderLabel: str(rawPopups.gallerySliderLabel, d.popups.gallerySliderLabel, 1, 50),
    gallerySideBySideLabel: str(rawPopups.gallerySideBySideLabel, d.popups.gallerySideBySideLabel, 1, 50),
    galleryBeforeLabel: str(rawPopups.galleryBeforeLabel, d.popups.galleryBeforeLabel, 1, 30),
    galleryAfterLabel: str(rawPopups.galleryAfterLabel, d.popups.galleryAfterLabel, 1, 30),
    galleryDragHint: str(rawPopups.galleryDragHint, d.popups.galleryDragHint, 1, 80),
    loadingPageText: str(rawPopups.loadingPageText, d.popups.loadingPageText, 1, 80),
    techNoticeEnabled:
      typeof rawPopups.techNoticeEnabled === 'boolean'
        ? rawPopups.techNoticeEnabled
        : d.popups.techNoticeEnabled,
    techNoticeBadge: str(rawPopups.techNoticeBadge, d.popups.techNoticeBadge, 1, 50),
    techNoticeTitle: str(rawPopups.techNoticeTitle, d.popups.techNoticeTitle, 2, 140),
    techNoticeBody: str(rawPopups.techNoticeBody, d.popups.techNoticeBody, 5, 600),
    techNoticeButton: str(rawPopups.techNoticeButton, d.popups.techNoticeButton, 1, 60),
    introEnabled:
      typeof rawPopups.introEnabled === 'boolean'
        ? rawPopups.introEnabled
        : d.popups.introEnabled,
    introBrandText: upgradeLegacyBrand(
      str(rawPopups.introBrandText, d.popups.introBrandText, 1, 80),
      d.popups.introBrandText,
    ),
    introBrandSymbol: optionalStr(rawPopups.introBrandSymbol, d.popups.introBrandSymbol, 8),
    introSubtitle: str(rawPopups.introSubtitle, d.popups.introSubtitle, 1, 140),
    introSkipLabel: optionalStr(rawPopups.introSkipLabel, d.popups.introSkipLabel, 60),
    introDurationSeconds: (() => {
      const n = Number(rawPopups.introDurationSeconds);
      return Number.isFinite(n) && n >= 0.8 && n <= 8
        ? Math.round(n * 10) / 10
        : d.popups.introDurationSeconds;
    })(),
    introAnimationStyle:
      rawPopups.introAnimationStyle === 'rise' || rawPopups.introAnimationStyle === 'zoom'
        ? rawPopups.introAnimationStyle
        : 'sheen',
    welcomeBadge: str(rawPopups.welcomeBadge, d.popups.welcomeBadge, 1, 80),
    welcomeScrollRequired:
      typeof rawPopups.welcomeScrollRequired === 'boolean'
        ? rawPopups.welcomeScrollRequired
        : d.popups.welcomeScrollRequired,
    welcomeDisplayTitle: str(rawPopups.welcomeDisplayTitle, d.popups.welcomeDisplayTitle, 1, 80),
    welcomeDisplayHint: optionalStr(rawPopups.welcomeDisplayHint, d.popups.welcomeDisplayHint, 100),
    welcomeAnimationsHeading: str(
      rawPopups.welcomeAnimationsHeading,
      d.popups.welcomeAnimationsHeading,
      1,
      60,
    ),
    welcomeMusicHeading: str(rawPopups.welcomeMusicHeading, d.popups.welcomeMusicHeading, 1, 60),
    welcomeAccountTitle: str(rawPopups.welcomeAccountTitle, d.popups.welcomeAccountTitle, 1, 80),
    welcomeAccountHint: optionalStr(rawPopups.welcomeAccountHint, d.popups.welcomeAccountHint, 120),
    welcomeTabSavedLabel: str(rawPopups.welcomeTabSavedLabel, d.popups.welcomeTabSavedLabel, 1, 40),
    welcomeTabClientLabel: str(
      rawPopups.welcomeTabClientLabel,
      d.popups.welcomeTabClientLabel,
      1,
      40,
    ),
    welcomeTabSwitchClientLabel: str(
      rawPopups.welcomeTabSwitchClientLabel,
      d.popups.welcomeTabSwitchClientLabel,
      1,
      40,
    ),
    welcomeTabGuestLabel: str(rawPopups.welcomeTabGuestLabel, d.popups.welcomeTabGuestLabel, 1, 40),
    welcomeTabOwnerLabel: str(rawPopups.welcomeTabOwnerLabel, d.popups.welcomeTabOwnerLabel, 1, 40),
    welcomeGuestTitle: str(rawPopups.welcomeGuestTitle, d.popups.welcomeGuestTitle, 1, 100),
    welcomeGuestBody: str(rawPopups.welcomeGuestBody, d.popups.welcomeGuestBody, 2, 300),
    welcomeReadyPrefix: str(rawPopups.welcomeReadyPrefix, d.popups.welcomeReadyPrefix, 1, 30),
    welcomeCtaClient: str(rawPopups.welcomeCtaClient, d.popups.welcomeCtaClient, 1, 60),
    welcomeCtaGuest: str(rawPopups.welcomeCtaGuest, d.popups.welcomeCtaGuest, 1, 60),
    welcomeCtaOwner: str(rawPopups.welcomeCtaOwner, d.popups.welcomeCtaOwner, 1, 60),
    welcomeCtaExisting: str(rawPopups.welcomeCtaExisting, d.popups.welcomeCtaExisting, 1, 60),
  };

  const rawWcm = (input.whyChooseMe && typeof input.whyChooseMe === 'object'
    ? input.whyChooseMe
    : {}) as Record<string, unknown>;

  const rawWcmStats = Array.isArray(rawWcm.stats)
    ? rawWcm.stats
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 6)
        .map((s, idx) => {
          const fb = d.whyChooseMe.stats[idx] ?? d.whyChooseMe.stats[0];
          const rawStatVal = str(s.value, fb.value, 1, 50);
          const rawStatLabel = str(s.label, fb.label, 1, 100);
          const isLegacyPayStat =
            /in-app pay/i.test(rawStatVal) ||
            /apple pay|google pay|card, apple|bank transfer/i.test(rawStatLabel);
          return {
            value: isLegacyPayStat ? fb.value : rawStatVal,
            label: isLegacyPayStat ? fb.label : rawStatLabel,
          };
        })
    : [];

  const rawWcmComps = Array.isArray(rawWcm.competitors)
    ? rawWcm.competitors
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .slice(0, 10)
        .map((c, idx) => {
          const fb = d.whyChooseMe.competitors[idx] ?? d.whyChooseMe.competitors[0];
          const minRaw = Number(c.minComparePrice);
          const maxRaw = Number(c.maxComparePrice);
          return {
            id: str(c.id, fb.id || `comp-${idx + 1}`, 1, 40),
            name: str(c.name, fb.name, 1, 80),
            whatTheyAre: str(c.whatTheyAre, fb.whatTheyAre, 2, 120),
            locationArea: str(c.locationArea, fb.locationArea, 2, 120),
            typicalPriceLabel: str(c.typicalPriceLabel, fb.typicalPriceLabel, 1, 120),
            minComparePrice:
              Number.isFinite(minRaw) && minRaw >= 0 && minRaw <= 2000
                ? Math.round(minRaw)
                : fb.minComparePrice,
            maxComparePrice:
              Number.isFinite(maxRaw) && maxRaw >= 0 && maxRaw <= 2000
                ? Math.round(maxRaw)
                : fb.maxComparePrice,
            bestSuitedFor: str(c.bestSuitedFor, fb.bestSuitedFor, 2, 300),
            whyOverkillOrFrustrating: Array.isArray(c.whyOverkillOrFrustrating)
              ? c.whyOverkillOrFrustrating
                  .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                  .map((x) => x.trim().slice(0, 260))
                  .slice(0, 8)
              : [...fb.whyOverkillOrFrustrating],
            myWinHeadline: str(c.myWinHeadline, fb.myWinHeadline, 2, 180),
            whyImBetter: Array.isArray(c.whyImBetter)
              ? c.whyImBetter
                  .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                  .map((x) => x.trim().slice(0, 320))
                  .slice(0, 8)
              : [...fb.whyImBetter],
          };
        })
    : [];

  const rawMatrixRows = Array.isArray(rawWcm.matrixRows)
    ? rawWcm.matrixRows
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .slice(0, 15)
        .map((r, idx) => {
          const fb = d.whyChooseMe.matrixRows[idx] ?? d.whyChooseMe.matrixRows[0];
          return {
            metric: str(r.metric, fb.metric, 1, 80),
            bailey: str(r.bailey, fb.bailey, 1, 100),
            concept: str(r.concept, fb.concept, 1, 100),
            dmValets: str(r.dmValets, fb.dmValets, 1, 100),
            justCarCare: str(r.justCarCare, fb.justCarCare, 1, 100),
            stanley: str(r.stanley, fb.stanley, 1, 100),
            pelton: str(r.pelton, fb.pelton, 1, 100),
          };
        })
    : [];

  const rawTimelineSteps = Array.isArray(rawWcm.timelineSteps)
    ? rawWcm.timelineSteps
        .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
        .slice(0, 10)
        .map((s, idx) => {
          const fb = d.whyChooseMe.timelineSteps[idx] ?? d.whyChooseMe.timelineSteps[0];
          return {
            step: str(s.step, String(idx + 1).padStart(2, '0'), 1, 10),
            timeRange: str(s.timeRange, fb.timeRange, 1, 40),
            title: str(s.title, fb.title, 2, 140),
            myAction: str(s.myAction, fb.myAction, 5, 500),
            elsewhere: str(s.elsewhere, fb.elsewhere, 2, 300),
          };
        })
    : [];

  const rawGuarantees = Array.isArray(rawWcm.guarantees)
    ? rawWcm.guarantees
        .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === 'object'))
        .slice(0, 8)
        .map((g, idx) => {
          const fb = d.whyChooseMe.guarantees[idx] ?? d.whyChooseMe.guarantees[0];
          return {
            title: str(g.title, fb.title, 2, 120),
            summary: str(g.summary, fb.summary, 2, 160),
            details: str(g.details, fb.details, 5, 450),
          };
        })
    : [];

  const whyChooseMe: WhyChooseMeContent = {
    kicker: str(rawWcm.kicker, d.whyChooseMe.kicker, 2, 120),
    titleStart: str(rawWcm.titleStart, d.whyChooseMe.titleStart, 2, 100),
    titleHighlight: str(rawWcm.titleHighlight, d.whyChooseMe.titleHighlight, 2, 100),
    subtitle: str(rawWcm.subtitle, d.whyChooseMe.subtitle, 5, 650),
    primaryCta: str(rawWcm.primaryCta, d.whyChooseMe.primaryCta, 1, 60),
    secondaryCta: str(rawWcm.secondaryCta, d.whyChooseMe.secondaryCta, 1, 60),
    stats: rawWcmStats.length > 0 ? rawWcmStats : d.whyChooseMe.stats.map((s) => ({ ...s })),
    switcherKicker: str(rawWcm.switcherKicker, d.whyChooseMe.switcherKicker, 2, 100),
    switcherTitle: str(rawWcm.switcherTitle, d.whyChooseMe.switcherTitle, 2, 140),
    switcherSubtitle: str(rawWcm.switcherSubtitle, d.whyChooseMe.switcherSubtitle, 2, 300),
    bestSuitedForLabel: str(rawWcm.bestSuitedForLabel, d.whyChooseMe.bestSuitedForLabel, 1, 60),
    baileyColPrefix: str(rawWcm.baileyColPrefix, d.whyChooseMe.baileyColPrefix, 1, 60),
    bookButtonPrefix: str(rawWcm.bookButtonPrefix, d.whyChooseMe.bookButtonPrefix, 1, 40),
    competitors:
      rawWcmComps.length > 0
        ? rawWcmComps
        : d.whyChooseMe.competitors.map((c) => ({
            ...c,
            whyOverkillOrFrustrating: [...c.whyOverkillOrFrustrating],
            whyImBetter: [...c.whyImBetter],
          })),
    matrixTitle: str(rawWcm.matrixTitle, d.whyChooseMe.matrixTitle, 2, 140),
    matrixSubtitle: str(rawWcm.matrixSubtitle, d.whyChooseMe.matrixSubtitle, 2, 300),
    matrixColFeature: str(rawWcm.matrixColFeature, d.whyChooseMe.matrixColFeature, 1, 60),
    matrixColBailey: str(rawWcm.matrixColBailey, d.whyChooseMe.matrixColBailey, 1, 60),
    matrixRows:
      rawMatrixRows.length > 0
        ? rawMatrixRows
        : d.whyChooseMe.matrixRows.map((r) => ({ ...r })),
    timelineKicker: str(rawWcm.timelineKicker, d.whyChooseMe.timelineKicker, 2, 120),
    timelineTitle: str(rawWcm.timelineTitle, d.whyChooseMe.timelineTitle, 2, 140),
    timelineSubtitle: str(rawWcm.timelineSubtitle, d.whyChooseMe.timelineSubtitle, 2, 300),
    timelineBaileyLabel: str(rawWcm.timelineBaileyLabel, d.whyChooseMe.timelineBaileyLabel, 1, 60),
    timelineRushLabel: str(rawWcm.timelineRushLabel, d.whyChooseMe.timelineRushLabel, 1, 60),
    timelineSteps:
      rawTimelineSteps.length > 0
        ? rawTimelineSteps
        : d.whyChooseMe.timelineSteps.map((s) => ({ ...s })),
    guaranteesKicker: str(rawWcm.guaranteesKicker, d.whyChooseMe.guaranteesKicker, 2, 100),
    guaranteesTitle: str(rawWcm.guaranteesTitle, d.whyChooseMe.guaranteesTitle, 2, 140),
    guarantees:
      rawGuarantees.length > 0
        ? rawGuarantees
        : d.whyChooseMe.guarantees.map((g) => ({ ...g })),
  };

  const rawSearch = (input.searchBar && typeof input.searchBar === 'object'
    ? input.searchBar
    : {}) as Record<string, unknown>;

  const rawChips = Array.isArray(rawSearch.popularChips)
    ? rawSearch.popularChips
        .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        .map((x) => x.trim().slice(0, 60))
        .slice(0, 12)
    : [];

  const searchBar: SearchBarContent = {
    placeholder: str(rawSearch.placeholder, d.searchBar.placeholder, 2, 160),
    submitButton: str(rawSearch.submitButton, d.searchBar.submitButton, 1, 40),
    emptyHint: str(rawSearch.emptyHint, d.searchBar.emptyHint, 1, 100),
    typingHintPrefix: str(rawSearch.typingHintPrefix, d.searchBar.typingHintPrefix, 1, 80),
    popularHeading: str(rawSearch.popularHeading, d.searchBar.popularHeading, 1, 80),
    popularChips: rawChips.length > 0 ? rawChips : [...d.searchBar.popularChips],
    aiOverviewTitle: str(rawSearch.aiOverviewTitle, d.searchBar.aiOverviewTitle, 1, 60),
    aiLoadingLabel: str(rawSearch.aiLoadingLabel, d.searchBar.aiLoadingLabel, 1, 80),
    peopleAlsoHeading: str(rawSearch.peopleAlsoHeading, d.searchBar.peopleAlsoHeading, 1, 80),
    organicDomainLabel: str(rawSearch.organicDomainLabel, d.searchBar.organicDomainLabel, 2, 80),
    blockedTitle: str(rawSearch.blockedTitle, d.searchBar.blockedTitle, 1, 60),
    blockedHeadline: str(rawSearch.blockedHeadline, d.searchBar.blockedHeadline, 2, 140),
    blockedBody: str(rawSearch.blockedBody, d.searchBar.blockedBody, 5, 320),
    blockedOkButton: str(rawSearch.blockedOkButton, d.searchBar.blockedOkButton, 1, 40),
  };

  const rawBookingFlow = (input.bookingFlow && typeof input.bookingFlow === 'object'
    ? input.bookingFlow
    : {}) as Record<string, unknown>;

  const rawPrep = Array.isArray(rawBookingFlow.prepChecklist)
    ? rawBookingFlow.prepChecklist
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .slice(0, 12)
        .map((p, idx) => {
          const fb = d.bookingFlow.prepChecklist[idx] ?? d.bookingFlow.prepChecklist[0];
          return {
            id: str(p.id, fb.id || `prep-${idx + 1}`, 1, 40),
            label: str(p.label, fb.label, 2, 120),
            detail: str(p.detail, fb.detail, 2, 260),
          };
        })
    : [];

  const bookingFlow: BookingFlowContent = {
    step1Title: str(rawBookingFlow.step1Title, d.bookingFlow.step1Title, 2, 100),
    otherStreetLabel: str(rawBookingFlow.otherStreetLabel, d.bookingFlow.otherStreetLabel, 1, 60),
    otherStreetSorryPrefix: str(rawBookingFlow.otherStreetSorryPrefix, d.bookingFlow.otherStreetSorryPrefix, 5, 300),
    step2TitlePrefix: str(rawBookingFlow.step2TitlePrefix, d.bookingFlow.step2TitlePrefix, 1, 80),
    agreeAllLabel: str(rawBookingFlow.agreeAllLabel, d.bookingFlow.agreeAllLabel, 1, 40),
    step3Title: str(rawBookingFlow.step3Title, d.bookingFlow.step3Title, 2, 120),
    cashAgreementText:
      /stripe|apple pay|google pay|by card,|uk bank transfer|bank details/i.test(
        typeof rawBookingFlow.cashAgreementText === 'string'
          ? rawBookingFlow.cashAgreementText
          : '',
      )
        ? d.bookingFlow.cashAgreementText
        : str(rawBookingFlow.cashAgreementText, d.bookingFlow.cashAgreementText, 5, 450),
    step4Title: str(rawBookingFlow.step4Title, d.bookingFlow.step4Title, 2, 120),
    submitButtonLabel: str(rawBookingFlow.submitButtonLabel, d.bookingFlow.submitButtonLabel, 2, 80),
    confirmedBadge: str(rawBookingFlow.confirmedBadge, d.bookingFlow.confirmedBadge, 1, 40),
    screenshotDoneTitle: str(rawBookingFlow.screenshotDoneTitle, d.bookingFlow.screenshotDoneTitle, 2, 120),
    screenshotDoneBody: str(rawBookingFlow.screenshotDoneBody, d.bookingFlow.screenshotDoneBody, 5, 300),
    screenshotConfirmButton: str(rawBookingFlow.screenshotConfirmButton, d.bookingFlow.screenshotConfirmButton, 2, 80),
    screenshotConfirmedButton: str(rawBookingFlow.screenshotConfirmedButton, d.bookingFlow.screenshotConfirmedButton, 2, 80),
    downloadPassButton: str(rawBookingFlow.downloadPassButton, d.bookingFlow.downloadPassButton, 2, 80),
    popConfettiButton: str(rawBookingFlow.popConfettiButton, d.bookingFlow.popConfettiButton, 2, 80),
    bookAnotherButton: str(rawBookingFlow.bookAnotherButton, d.bookingFlow.bookAnotherButton, 2, 80),
    dayOfChecklistLine: str(rawBookingFlow.dayOfChecklistLine, d.bookingFlow.dayOfChecklistLine, 5, 300),
    notifyOwnerTitle: str(rawBookingFlow.notifyOwnerTitle, d.bookingFlow.notifyOwnerTitle, 2, 140),
    prepChecklist:
      rawPrep.length > 0
        ? rawPrep
        : d.bookingFlow.prepChecklist.map((p) => ({ ...p })),
  };

  const rawQuiz = (input.quizConfig && typeof input.quizConfig === 'object'
    ? input.quizConfig
    : {}) as Record<string, unknown>;

  const rawWaitMs = Number(rawQuiz.analyzeWaitMs);
  const analyzeWaitMs =
    Number.isFinite(rawWaitMs) && rawWaitMs >= 500 && rawWaitMs <= 15000
      ? Math.round(rawWaitMs)
      : d.quizConfig.analyzeWaitMs;

  const rawAnalyzing = Array.isArray(rawQuiz.analyzingMessages)
    ? rawQuiz.analyzingMessages
        .filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
        .map((m) => m.trim().slice(0, 140))
        .slice(0, 8)
    : [];

  const rawQuizQuestions = Array.isArray(rawQuiz.questions)
    ? rawQuiz.questions
        .filter((q): q is Record<string, unknown> => Boolean(q && typeof q === 'object'))
        .slice(0, 25)
        .map((q, idx) => {
          const fb = d.quizConfig.questions[idx] ?? d.quizConfig.questions[0];
          const rawOpts = Array.isArray(q.options)
            ? q.options
                .filter((o): o is Record<string, unknown> => Boolean(o && typeof o === 'object'))
                .slice(0, 6)
                .map((o, oIdx) => {
                  const fbOpt = fb.options[oIdx] ?? fb.options[0];
                  const ptsRaw = Number(o.points);
                  return {
                    value: str(o.value, fbOpt.value, 1, 40),
                    label: str(o.label, fbOpt.label, 1, 140),
                    hint: str(o.hint, fbOpt.hint, 1, 200),
                    points:
                      Number.isFinite(ptsRaw) && ptsRaw >= 0 && ptsRaw <= 20
                        ? Math.round(ptsRaw)
                        : fbOpt.points,
                  };
                })
            : [];
          return {
            id: str(q.id, fb.id, 1, 40),
            stepTitle: str(q.stepTitle, fb.stepTitle, 1, 60),
            prompt: str(q.prompt, fb.prompt, 2, 180),
            helper: str(q.helper, fb.helper, 2, 260),
            options:
              rawOpts.length > 0
                ? rawOpts
                : fb.options.map((o) => ({ ...o })),
          };
        })
    : [];

  const baseQuestions =
    rawQuizQuestions.length > 0
      ? rawQuizQuestions
      : d.quizConfig.questions.map((q) => ({
          ...q,
          options: q.options.map((o) => ({ ...o })),
        }));

  const existingQIds = new Set(baseQuestions.map((q) => q.id));
  const finalQuestions = [...baseQuestions];
  for (const defQ of d.quizConfig.questions) {
    if (!existingQIds.has(defQ.id)) {
      finalQuestions.push({
        ...defQ,
        options: defQ.options.map((o) => ({ ...o })),
      });
    }
  }

  const quizConfig: QuizConfigContent = {
    analyzeWaitMs,
    analyzingMessages:
      rawAnalyzing.length > 0 ? rawAnalyzing : [...d.quizConfig.analyzingMessages],
    questions: finalQuestions,
  };

  const rawTitles = (input.pageTitles && typeof input.pageTitles === 'object'
    ? input.pageTitles
    : {}) as Record<string, unknown>;

  const pageTitles: PageTitlesContent = {
    services: str(rawTitles.services, d.pageTitles.services, 1, 60),
    whyChooseMe: str(rawTitles.whyChooseMe, d.pageTitles.whyChooseMe, 1, 60),
    gallery: str(rawTitles.gallery, d.pageTitles.gallery, 1, 60),
    rules: str(rawTitles.rules, d.pageTitles.rules, 1, 60),
    faq: str(rawTitles.faq, d.pageTitles.faq, 1, 60),
    reviews: str(rawTitles.reviews, d.pageTitles.reviews, 1, 60),
    weather: str(rawTitles.weather, d.pageTitles.weather, 1, 60),
    carType: str(rawTitles.carType, d.pageTitles.carType, 1, 60),
    quiz: str(rawTitles.quiz, d.pageTitles.quiz, 1, 60),
    book: str(rawTitles.book, d.pageTitles.book, 1, 60),
    manageBooking: str(rawTitles.manageBooking, d.pageTitles.manageBooking, 1, 60),
    clientLogin: str(rawTitles.clientLogin, d.pageTitles.clientLogin, 1, 60),
    ownerLogin: str(rawTitles.ownerLogin, d.pageTitles.ownerLogin, 1, 60),
    legal: str(rawTitles.legal, d.pageTitles.legal, 1, 60),
    websiteCode: str(rawTitles.websiteCode, d.pageTitles.websiteCode, 1, 60),
    websiteMadeWith: str(rawTitles.websiteMadeWith, d.pageTitles.websiteMadeWith, 1, 60),
  };

  const rawSeasonal = (input.seasonalCare && typeof input.seasonalCare === 'object'
    ? input.seasonalCare
    : {}) as Record<string, unknown>;

  const rawSeasonalTips = Array.isArray(rawSeasonal.tips)
    ? rawSeasonal.tips.filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
    : [];

  const seasonalTips: SeasonalTipItem[] = (['spring', 'summer', 'autumn', 'winter'] as const).map(
    (seasonId, idx) => {
      const fb = d.seasonalCare.tips[idx];
      const match =
        rawSeasonalTips.find((t) => t.id === seasonId) ??
        rawSeasonalTips[idx] ??
        ({} as Record<string, unknown>);
      return {
        id: seasonId,
        seasonName: str(match.seasonName, fb.seasonName, 2, 30),
        monthsLabel: str(match.monthsLabel, fb.monthsLabel, 2, 30),
        tipTitle: str(match.tipTitle, fb.tipTitle, 2, 80),
        tipSummary: str(match.tipSummary, fb.tipSummary, 5, 320),
        quickAction: str(match.quickAction, fb.quickAction, 3, 140),
        recommendedPackageId:
          match.recommendedPackageId === '120' || match.recommendedPackageId === '180'
            ? match.recommendedPackageId
            : fb.recommendedPackageId,
      };
    },
  );

  const seasonalCare: SeasonalCareContent = {
    enabled:
      typeof rawSeasonal.enabled === 'boolean' ? rawSeasonal.enabled : d.seasonalCare.enabled,
    kicker: str(rawSeasonal.kicker, d.seasonalCare.kicker, 2, 80),
    sectionTitle: str(rawSeasonal.sectionTitle, d.seasonalCare.sectionTitle, 2, 120),
    sectionSubtitle: str(rawSeasonal.sectionSubtitle, d.seasonalCare.sectionSubtitle, 5, 300),
    ctaButtonText: str(rawSeasonal.ctaButtonText, d.seasonalCare.ctaButtonText, 2, 60),
    tips: seasonalTips,
  };

  const rawMonzo = (input.monzoPayment && typeof input.monzoPayment === 'object'
    ? input.monzoPayment
    : {}) as Record<string, unknown>;

  const upgradeIfLegacyMonzo = (val: string, fallback: string) =>
    /stripe/i.test(val) ||
    /apple pay/i.test(val) ||
    /google pay/i.test(val) ||
    /Pay Securely Now/i.test(val) ||
    /Complete Your In-App Payment/i.test(val) ||
    /Complete Your UK Bank Transfer/i.test(val) ||
    /Complete Your Booking Payment/i.test(val) ||
    /Complete Your Monzo Online Payment/i.test(val) ||
    /complete your Monzo transfer/i.test(val) ||
    /get his Monzo link right away/i.test(val) ||
    /I've Paid via Monzo —/i.test(val) ||
    /I've Paid via Monzo"/i.test(val) ||
    /UK Bank Transfer/i.test(val) ||
    /Sort Code/i.test(val) ||
    /Pay with Monzo \/ Bank/i.test(val) ||
    /Under 16s/i.test(val)
      ? fallback
      : val;

  const monzoPayment: MonzoPaymentContent = {
    monzoMeInput: optionalStr(rawMonzo.monzoMeInput, d.monzoPayment.monzoMeInput, 260),
    bankAccountName: optionalStr(
      rawMonzo.bankAccountName,
      d.monzoPayment.bankAccountName,
      80,
    ),
    bankSortCode: normalizeSortCode(
      typeof rawMonzo.bankSortCode === 'string' ? rawMonzo.bankSortCode : d.monzoPayment.bankSortCode,
    ),
    bankAccountNumber: normalizeAccountNumber(
      typeof rawMonzo.bankAccountNumber === 'string'
        ? rawMonzo.bankAccountNumber
        : d.monzoPayment.bankAccountNumber,
    ),
    bankName: optionalStr(rawMonzo.bankName, d.monzoPayment.bankName, 60),
    enableBankTransferFallback:
      typeof rawMonzo.enableBankTransferFallback === 'boolean'
        ? rawMonzo.enableBankTransferFallback
        : d.monzoPayment.enableBankTransferFallback,
    payeeDisplayName: upgradeIfLegacyMonzo(
      str(rawMonzo.payeeDisplayName, d.monzoPayment.payeeDisplayName, 2, 80),
      d.monzoPayment.payeeDisplayName,
    ),
    checkoutTitle: upgradeIfLegacyMonzo(
      str(rawMonzo.checkoutTitle, d.monzoPayment.checkoutTitle, 2, 120),
      d.monzoPayment.checkoutTitle,
    ),
    checkoutInstructions: upgradeIfLegacyMonzo(
      str(rawMonzo.checkoutInstructions, d.monzoPayment.checkoutInstructions, 5, 500),
      d.monzoPayment.checkoutInstructions,
    ),
    payButtonLabel: upgradeIfLegacyMonzo(
      str(rawMonzo.payButtonLabel, d.monzoPayment.payButtonLabel, 2, 60),
      d.monzoPayment.payButtonLabel,
    ),
    fallbackPendingNotice: upgradeIfLegacyMonzo(
      str(rawMonzo.fallbackPendingNotice, d.monzoPayment.fallbackPendingNotice, 5, 500),
      d.monzoPayment.fallbackPendingNotice,
    ),
    confirmPaidButtonLabel: upgradeIfLegacyMonzo(
      str(rawMonzo.confirmPaidButtonLabel, d.monzoPayment.confirmPaidButtonLabel, 2, 100),
      d.monzoPayment.confirmPaidButtonLabel,
    ),
    pendingPassTitle: str(rawMonzo.pendingPassTitle, d.monzoPayment.pendingPassTitle, 2, 120),
    unconfirmedWarningTitle: str(
      rawMonzo.unconfirmedWarningTitle,
      d.monzoPayment.unconfirmedWarningTitle,
      2,
      160,
    ),
    unconfirmedWarningBody: upgradeIfLegacyMonzo(
      str(rawMonzo.unconfirmedWarningBody, d.monzoPayment.unconfirmedWarningBody, 5, 600),
      d.monzoPayment.unconfirmedWarningBody,
    ),
    noRefundWarning: upgradeIfLegacyMonzo(
      str(rawMonzo.noRefundWarning, d.monzoPayment.noRefundWarning, 5, 400),
      d.monzoPayment.noRefundWarning,
    ),
    awaitingConfirmBadge: str(
      rawMonzo.awaitingConfirmBadge,
      d.monzoPayment.awaitingConfirmBadge,
      2,
      60,
    ),
    paidBadge: str(rawMonzo.paidBadge, d.monzoPayment.paidBadge, 2, 60),
    clientConfirmEmailSubject: str(
      rawMonzo.clientConfirmEmailSubject,
      d.monzoPayment.clientConfirmEmailSubject,
      4,
      160,
    ),
    clientConfirmEmailNote: upgradeIfLegacyMonzo(
      str(rawMonzo.clientConfirmEmailNote, d.monzoPayment.clientConfirmEmailNote, 5, 600),
      d.monzoPayment.clientConfirmEmailNote,
    ),
    ownerConfirmEmailSubject: str(
      rawMonzo.ownerConfirmEmailSubject,
      d.monzoPayment.ownerConfirmEmailSubject,
      4,
      160,
    ),
    ownerConfirmEmailNote: upgradeIfLegacyMonzo(
      str(rawMonzo.ownerConfirmEmailNote, d.monzoPayment.ownerConfirmEmailNote, 5, 600),
      d.monzoPayment.ownerConfirmEmailNote,
    ),
    postServiceEmailSubject: str(
      rawMonzo.postServiceEmailSubject,
      d.monzoPayment.postServiceEmailSubject,
      4,
      160,
    ),
    postServiceEmailNote: upgradeIfLegacyMonzo(
      str(rawMonzo.postServiceEmailNote, d.monzoPayment.postServiceEmailNote, 5, 600),
      d.monzoPayment.postServiceEmailNote,
    ),
    clientCustomizeButtonLabel: str(
      rawMonzo.clientCustomizeButtonLabel,
      d.monzoPayment.clientCustomizeButtonLabel,
      2,
      40,
    ),
  };

  const rawEmailSchedule =
    input.emailSchedule && typeof input.emailSchedule === 'object'
      ? (input.emailSchedule as Record<string, unknown>)
      : {};
  const clampMinutes = (val: unknown, fallback: number) =>
    typeof val === 'number' && Number.isFinite(val)
      ? Math.max(0, Math.min(10080, Math.round(val)))
      : fallback;

  const emailSchedule: EmailScheduleContent = {
    clientBookedEnabled:
      typeof rawEmailSchedule.clientBookedEnabled === 'boolean'
        ? rawEmailSchedule.clientBookedEnabled
        : d.emailSchedule.clientBookedEnabled,
    clientBookedDelayMinutes: clampMinutes(
      rawEmailSchedule.clientBookedDelayMinutes,
      d.emailSchedule.clientBookedDelayMinutes,
    ),
    paymentReminderEnabled:
      typeof rawEmailSchedule.paymentReminderEnabled === 'boolean'
        ? rawEmailSchedule.paymentReminderEnabled
        : d.emailSchedule.paymentReminderEnabled,
    paymentReminderDelayMinutes: clampMinutes(
      rawEmailSchedule.paymentReminderDelayMinutes,
      d.emailSchedule.paymentReminderDelayMinutes,
    ),
    clientConfirmEnabled:
      typeof rawEmailSchedule.clientConfirmEnabled === 'boolean'
        ? rawEmailSchedule.clientConfirmEnabled
        : d.emailSchedule.clientConfirmEnabled,
    clientConfirmDelayMinutes: clampMinutes(
      rawEmailSchedule.clientConfirmDelayMinutes,
      d.emailSchedule.clientConfirmDelayMinutes,
    ),
    preServiceReminderEnabled:
      typeof rawEmailSchedule.preServiceReminderEnabled === 'boolean'
        ? rawEmailSchedule.preServiceReminderEnabled
        : d.emailSchedule.preServiceReminderEnabled,
    preServiceReminderMinutesBefore: clampMinutes(
      rawEmailSchedule.preServiceReminderMinutesBefore,
      d.emailSchedule.preServiceReminderMinutesBefore,
    ),
    postServiceEmailEnabled:
      typeof rawEmailSchedule.postServiceEmailEnabled === 'boolean'
        ? rawEmailSchedule.postServiceEmailEnabled
        : d.emailSchedule.postServiceEmailEnabled,
    postServiceDelayMinutes: clampMinutes(
      rawEmailSchedule.postServiceDelayMinutes,
      d.emailSchedule.postServiceDelayMinutes,
    ),
  };

  const rawEmailCustom =
    input.emailCustomization && typeof input.emailCustomization === 'object'
      ? (input.emailCustomization as Record<string, unknown>)
      : {};
  const hexColor = (val: unknown, fallback: string) =>
    typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())
      ? val.trim().toLowerCase()
      : fallback;

  const emailCustomization: EmailCustomizationContent = {
    headerKicker: str(rawEmailCustom.headerKicker, d.emailCustomization.headerKicker, 2, 80),
    headerBrandName: upgradeLegacyBrand(
      str(rawEmailCustom.headerBrandName, d.emailCustomization.headerBrandName, 2, 80),
      d.emailCustomization.headerBrandName,
    ),
    headerTagline: str(rawEmailCustom.headerTagline, d.emailCustomization.headerTagline, 2, 180),
    accentColorHex: hexColor(
      rawEmailCustom.accentColorHex,
      d.emailCustomization.accentColorHex,
    ),
    headerBgHex: hexColor(rawEmailCustom.headerBgHex, d.emailCustomization.headerBgHex),
    showLogo:
      typeof rawEmailCustom.showLogo === 'boolean'
        ? rawEmailCustom.showLogo
        : d.emailCustomization.showLogo,
    showHeroBanner:
      typeof rawEmailCustom.showHeroBanner === 'boolean'
        ? rawEmailCustom.showHeroBanner
        : d.emailCustomization.showHeroBanner,
    showFeatureBanner:
      typeof rawEmailCustom.showFeatureBanner === 'boolean'
        ? rawEmailCustom.showFeatureBanner
        : d.emailCustomization.showFeatureBanner,
    showChecklistCard:
      typeof rawEmailCustom.showChecklistCard === 'boolean'
        ? rawEmailCustom.showChecklistCard
        : d.emailCustomization.showChecklistCard,
    footerBrandLine: upgradeLegacyBrand(
      str(rawEmailCustom.footerBrandLine, d.emailCustomization.footerBrandLine, 2, 100),
      d.emailCustomization.footerBrandLine,
    ),
    footerSubtext: str(rawEmailCustom.footerSubtext, d.emailCustomization.footerSubtext, 5, 260),
    footerPolicyNote: str(
      rawEmailCustom.footerPolicyNote,
      d.emailCustomization.footerPolicyNote,
      5,
      300,
    ),
    confirmBadgeText: str(
      rawEmailCustom.confirmBadgeText,
      d.emailCustomization.confirmBadgeText,
      2,
      80,
    ),
    confirmCtaLabel: str(
      rawEmailCustom.confirmCtaLabel,
      d.emailCustomization.confirmCtaLabel,
      2,
      80,
    ),
    confirmSignOff: str(
      rawEmailCustom.confirmSignOff,
      d.emailCustomization.confirmSignOff,
      2,
      80,
    ),
    rescheduleBadgeText: str(
      rawEmailCustom.rescheduleBadgeText,
      d.emailCustomization.rescheduleBadgeText,
      2,
      80,
    ),
    clientRescheduleSubject: str(
      rawEmailCustom.clientRescheduleSubject,
      d.emailCustomization.clientRescheduleSubject,
      4,
      160,
    ),
    clientRescheduleIntro: str(
      rawEmailCustom.clientRescheduleIntro,
      d.emailCustomization.clientRescheduleIntro,
      5,
      600,
    ),
    clientRescheduleNote: str(
      rawEmailCustom.clientRescheduleNote,
      d.emailCustomization.clientRescheduleNote,
      5,
      400,
    ),
    ownerRescheduleSubject: str(
      rawEmailCustom.ownerRescheduleSubject,
      d.emailCustomization.ownerRescheduleSubject,
      4,
      160,
    ),
    ownerRescheduleIntro: str(
      rawEmailCustom.ownerRescheduleIntro,
      d.emailCustomization.ownerRescheduleIntro,
      5,
      600,
    ),
    ownerRescheduleNote: str(
      rawEmailCustom.ownerRescheduleNote,
      d.emailCustomization.ownerRescheduleNote,
      5,
      400,
    ),
  };

  const upgradeIfLegacyPayment = (val: string, fallback: string) =>
    /cash/i.test(val) ||
    /Pay £0 Now/i.test(val) ||
    /£0 deposit/i.test(val) ||
    /£0 upfront/i.test(val) ||
    /Zero cancellation fees apply/i.test(val) ||
    /stripe/i.test(val) ||
    /apple pay/i.test(val) ||
    /google pay/i.test(val) ||
    /uk bank transfer/i.test(val) ||
    /sort code/i.test(val) ||
    /account number/i.test(val) ||
    /by card,/i.test(val) ||
    /under 16s/i.test(val) ||
    /online via Monzo/i.test(val) ||
    /Monzo transfer/i.test(val)
      ? fallback
      : val;

  return {
    brandName: upgradeLegacyBrand(
      str(input.brandName, d.brandName, 2, 80),
      d.brandName,
    ),
    businessFullName: upgradeLegacyBrand(
      str(input.businessFullName, d.businessFullName, 2, 100),
      d.businessFullName,
    ),
    heroBadgeLocation: str(input.heroBadgeLocation, d.heroBadgeLocation, 2, 80),
    heroHeadlineStart: str(input.heroHeadlineStart, d.heroHeadlineStart, 1, 100),
    heroHeadlineHighlight: str(input.heroHeadlineHighlight, d.heroHeadlineHighlight, 1, 100),
    heroHeadlineEnd: str(input.heroHeadlineEnd, d.heroHeadlineEnd, 1, 100),
    heroIntro1: str(input.heroIntro1, d.heroIntro1, 5, 500),
    heroIntro2: str(input.heroIntro2, d.heroIntro2, 5, 500),
    promiseCards,
    streetsCardTitle: str(input.streetsCardTitle, d.streetsCardTitle, 2, 120),
    streetsCardDescription: str(input.streetsCardDescription, d.streetsCardDescription, 5, 500),
    holidayCardTitle: str(input.holidayCardTitle, d.holidayCardTitle, 2, 120),
    holidayCardPara1: str(input.holidayCardPara1, d.holidayCardPara1, 5, 500),
    holidayCardPara2: str(input.holidayCardPara2, d.holidayCardPara2, 5, 500),
    servicesSectionTitle: upgradeIfLegacyPayment(
      str(input.servicesSectionTitle, d.servicesSectionTitle, 2, 140),
      d.servicesSectionTitle,
    ),
    servicesSectionSubtitle: sanitizeSubtitle(str(input.servicesSectionSubtitle, d.servicesSectionSubtitle, 2, 300)),
    gallerySectionTitle: str(input.gallerySectionTitle, d.gallerySectionTitle, 2, 120),
    gallerySectionSubtitle: str(input.gallerySectionSubtitle, d.gallerySectionSubtitle, 2, 300),
    galleryCalloutTitle: str(input.galleryCalloutTitle, d.galleryCalloutTitle, 2, 140),
    galleryCalloutSubtitle: str(input.galleryCalloutSubtitle, d.galleryCalloutSubtitle, 2, 300),
    bottomCtaTitle: str(input.bottomCtaTitle, d.bottomCtaTitle, 2, 140),
    bottomCtaSubtitle: upgradeIfLegacyPayment(
      str(input.bottomCtaSubtitle, d.bottomCtaSubtitle, 2, 300),
      d.bottomCtaSubtitle,
    ),
    contact,
    streets,
    packages,
    comparisonRows,
    interiorZones,
    houseRules,
    faqs: faqs.map((f) =>
      f.id === 'cancellation-policy' &&
      (/cash/i.test(f.answer) || /stripe|bank transfer|under 16s/i.test(f.answer))
        ? { ...f, question: d.faqs[1].question, answer: d.faqs[1].answer }
        : f,
    ),
    footerDescription: str(input.footerDescription, d.footerDescription, 5, 500),
    footerTagline: upgradeIfLegacyPayment(
      str(input.footerTagline, d.footerTagline, 5, 300),
      d.footerTagline,
    ),
    legalNoticeNote: optionalStr(input.legalNoticeNote, d.legalNoticeNote, 1000),
    experienceStats,
    announcementBanner,
    galleryShowcases,
    legalTerms: {
      ...legalTerms,
      heading3: upgradeIfLegacyPayment(legalTerms.heading3, d.legalTerms.heading3),
      paymentTerms: upgradeIfLegacyPayment(legalTerms.paymentTerms, d.legalTerms.paymentTerms),
      heading5: upgradeIfLegacyPayment(legalTerms.heading5, d.legalTerms.heading5),
      cancellationPolicy: upgradeIfLegacyPayment(legalTerms.cancellationPolicy, d.legalTerms.cancellationPolicy),
    },
    navLabels,
    pageHeaders,
    popups,
    whyChooseMe: {
      ...whyChooseMe,
      stats: whyChooseMe.stats.map((st, idx) => ({
        value: upgradeIfLegacyPayment(st.value, d.whyChooseMe.stats[idx]?.value ?? st.value),
        label: upgradeIfLegacyPayment(st.label, d.whyChooseMe.stats[idx]?.label ?? st.label),
      })),
      matrixRows: whyChooseMe.matrixRows.map((row, idx) => ({
        ...row,
        bailey: upgradeIfLegacyPayment(row.bailey, d.whyChooseMe.matrixRows[idx]?.bailey ?? row.bailey),
      })),
      timelineSteps: whyChooseMe.timelineSteps.map((step, idx) => ({
        ...step,
        title: upgradeIfLegacyPayment(step.title, d.whyChooseMe.timelineSteps[idx]?.title ?? step.title),
        myAction: upgradeIfLegacyPayment(step.myAction, d.whyChooseMe.timelineSteps[idx]?.myAction ?? step.myAction),
      })),
      competitors: whyChooseMe.competitors.map((comp, cIdx) => ({
        ...comp,
        whyImBetter: comp.whyImBetter.map((line, lIdx) =>
          upgradeIfLegacyPayment(line, d.whyChooseMe.competitors[cIdx]?.whyImBetter[lIdx] ?? line),
        ),
      })),
    },
    searchBar,
    bookingFlow: {
      ...bookingFlow,
      step3Title: upgradeIfLegacyPayment(bookingFlow.step3Title, d.bookingFlow.step3Title),
      cashAgreementText: upgradeIfLegacyPayment(bookingFlow.cashAgreementText, d.bookingFlow.cashAgreementText),
      submitButtonLabel: upgradeIfLegacyPayment(bookingFlow.submitButtonLabel, d.bookingFlow.submitButtonLabel),
      prepChecklist: bookingFlow.prepChecklist.map((item) =>
        item.id === 'cash' || /cash|stripe|bank transfer|under 16s/i.test(item.label)
          ? {
              id: 'monzo',
              label: d.bookingFlow.prepChecklist[5].label,
              detail: d.bookingFlow.prepChecklist[5].detail,
            }
          : item,
      ),
    },
    monzoPayment,
    emailSchedule,
    emailCustomization,
    quizConfig,
    seasonalCare,
    pageTitles,
  };
}
