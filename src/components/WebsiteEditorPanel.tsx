import { useId, useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  CloudSun,
  Eye,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Layout,
  ListChecks,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { TechnicalNoticeModal } from './TechnicalNoticeModal';
import { IntroSplash } from './IntroSplash';
import { UnifiedEntryModal } from './UnifiedEntryModal';
import {
  SITE_CONTENT_UPDATED_EVENT,
  useSiteContent,
} from '../context/SiteContentContext';
import {
  DEFAULT_SITE_CONTENT,
  normalizeSiteContent,
  type SiteContent,
} from '../utils/siteContent';
import { PageId } from '../data/baileyData';
import { WhyChooseMeEditorSection } from './editor/WhyChooseMeEditorSection';
import {
  BookingFlowEditorSection,
  ToolsEditorSection,
} from './editor/BookingAndToolsEditorSections';

interface WebsiteEditorPanelProps {
  ownerPassword: string;
}

type EditorSection =
  | 'brand'
  | 'nav'
  | 'services'
  | 'zones'
  | 'why-choose-me'
  | 'streets'
  | 'stats'
  | 'gallery'
  | 'rules'
  | 'faqs'
  | 'booking'
  | 'tools'
  | 'pages'
  | 'contact';

const AVAILABLE_PAGES: { id: PageId; label: string }[] = [
  { id: 'book', label: 'Book a Clean' },
  { id: 'home', label: 'Home Page' },
  { id: 'services', label: 'What I Clean' },
  { id: 'why-choose-me', label: 'Why Choose Me' },
  { id: 'gallery', label: 'Before & After Photos' },
  { id: 'car-type', label: 'Check Car Type' },
  { id: 'quiz', label: 'Clean Quiz' },
  { id: 'rules', label: 'Rules' },
  { id: 'weather', label: 'Weather' },
  { id: 'faq', label: 'FAQs' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'legal', label: 'Legal Terms' },
];

export function WebsiteEditorPanel({ ownerPassword }: WebsiteEditorPanelProps) {
  const { siteContent } = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(() => siteContent);
  const [dirty, setDirty] = useState(false);
  const [activeSection, setActiveSection] = useState<EditorSection>('brand');
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTechNotice, setPreviewTechNotice] = useState(false);
  const [previewFlow, setPreviewFlow] = useState<
    'none' | 'intro-playing' | 'intro-transitioning' | 'popup-only'
  >('none');

  const searchInputId = useId();

  useEffect(() => {
    if (!dirty) {
      setDraft(siteContent);
    } else {
      setDraft((prev) => ({
        ...prev,
        emailSchedule: siteContent.emailSchedule,
      }));
    }
  }, [siteContent, dirty]);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDirty(true);
    setSavedMsg('');
    setErrorMsg('');
    setConfirmReset(false);
    setDraft((prev) => updater(prev));
  };

  const persistContent = async (payload: SiteContent, successText: string) => {
    setSaving(true);
    setSavedMsg('');
    setErrorMsg('');
    try {
      const normalized = normalizeSiteContent(payload);
      const res = await fetch('/api/site-content/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: ownerPassword,
          content: normalized,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || 'Could not save website changes.');
      }
      setDraft(normalized);
      setDirty(false);
      setConfirmReset(false);
      setSavedMsg(successText);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: normalized }),
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save website changes right now.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    await persistContent(
      { ...draft, emailSchedule: siteContent.emailSchedule },
      'Saved & published! Every page on your website updated live.',
    );
  };

  const handleResetDefaults = async () => {
    await persistContent(
      DEFAULT_SITE_CONTENT,
      'Restored all website text, prices, zones, streets, bio, rules, and FAQs back to defaults.',
    );
  };

  // Search indexing across sections to allow Bailey to jump immediately to any matching field
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const matches: { section: EditorSection; label: string; field: string }[] = [];

    const check = (section: EditorSection, label: string, field: string, val?: unknown) => {
      if (typeof val === 'string' && val.toLowerCase().includes(q)) {
        matches.push({ section, label, field });
      } else if (typeof val === 'number' && String(val).includes(q)) {
        matches.push({ section, label, field });
      }
    };

    // Brand & Experience Stats & Home Media
    check('brand', 'Hero & Brand', 'Navbar Brand Name', draft.brandName);
    check('brand', 'Hero & Brand', 'Full Business Name', draft.businessFullName);
    check('brand', 'Hero & Brand', 'Location Badge', draft.heroBadgeLocation);
    check('brand', 'Hero & Brand', 'Headline Start', draft.heroHeadlineStart);
    check('brand', 'Hero & Brand', 'Headline Highlight', draft.heroHeadlineHighlight);
    check('brand', 'Hero & Brand', 'Headline End', draft.heroHeadlineEnd);
    check('brand', 'Hero & Brand', 'Intro Para 1', draft.heroIntro1);
    check('brand', 'Hero & Brand', 'Intro Para 2', draft.heroIntro2);
    check('brand', 'Hero & Brand', 'Home Services Title', draft.servicesSectionTitle);
    check('brand', 'Hero & Brand', 'Home Services Subtitle', draft.servicesSectionSubtitle);
    check('brand', 'Hero & Brand', 'Bottom CTA Title', draft.bottomCtaTitle);
    check('brand', 'Hero & Brand', 'Bottom CTA Subtitle', draft.bottomCtaSubtitle);
    check('brand', 'Hero & Brand', 'Home Hero Image Alt', draft.popups.homeHeroImageAlt);
    check('brand', 'Hero & Brand', 'Home Hero Caption', draft.popups.homeHeroImageCaption);
    check('brand', 'Hero & Brand', 'Home Sparkle Tooltip', draft.popups.homeHeroSparkleTitle);
    Object.entries(draft.experienceStats).forEach(([k, v]) => {
      check('brand', 'Hero & Brand', `Experience: ${k}`, v);
    });
    draft.promiseCards.forEach((c, idx) => {
      check('brand', 'Hero & Brand', `Promise Card #${idx + 1}`, `${c.value} ${c.label}`);
    });
    check(
      'brand',
      'Hero & Brand',
      'Seasonal Car Care Headers',
      `${draft.seasonalCare.kicker} ${draft.seasonalCare.sectionTitle} ${draft.seasonalCare.sectionSubtitle} ${draft.seasonalCare.ctaButtonText}`,
    );
    draft.seasonalCare.tips.forEach((tip) => {
      check(
        'brand',
        'Hero & Brand',
        `Seasonal Tip: ${tip.seasonName}`,
        `${tip.seasonName} ${tip.monthsLabel} ${tip.tipTitle} ${tip.tipSummary} ${tip.quickAction}`,
      );
    });

    // Services
    draft.packages.forEach((p) => {
      check('services', 'Services & Pricing', `${p.name} Price`, `£${p.priceGBP}`);
      check('services', 'Services & Pricing', `${p.name} Duration`, `${p.durationMinutes} mins`);
      check('services', 'Services & Pricing', `${p.name} Tier Badge`, p.tierLabel);
      check('services', 'Services & Pricing', `${p.name} Short Title`, p.shortTitle);
      check('services', 'Services & Pricing', `${p.name} Summary`, p.summary);
      p.highlights.forEach((h) => check('services', 'Services & Pricing', `${p.shortTitle} Highlight`, h));
      (p.limitations || []).forEach((l) => check('services', 'Services & Pricing', `${p.shortTitle} Limitation`, l));
    });
    draft.comparisonRows.forEach((r) => {
      check('services', 'Services & Pricing', `Comparison: ${r.feature}`, `${r.feature} ${r.basic} ${r.deep}`);
    });
    check('services', 'Services & Pricing', 'Services Quiz Button', draft.pageHeaders.servicesQuizButton);
    check('services', 'Services & Pricing', 'Table Included Header', draft.pageHeaders.servicesTableColIncluded);
    check('services', 'Services & Pricing', 'Zones Expand Prefix', draft.pageHeaders.servicesZonesExpandPrefix);
    check('services', 'Services & Pricing', 'Zones Close Label', draft.pageHeaders.servicesZonesCloseLabel);
    check('services', 'Services & Pricing', 'Zone Care Note Prefix', draft.pageHeaders.servicesZoneCareNotePrefix);
    check('services', 'Services & Pricing', 'Services Hero Image Alt', draft.popups.servicesHeroImageAlt);
    check('services', 'Services & Pricing', 'Services Hero Caption', draft.popups.servicesHeroImageCaption);

    // Zones
    draft.interiorZones.forEach((z) => {
      check('zones', 'Interior Zones', `Zone: ${z.name}`, `${z.id} ${z.name} ${z.clean120} ${z.clean180} ${z.careNote}`);
    });

    // Why Choose Me
    check('why-choose-me', 'Why Choose Me', 'Header Kicker', draft.whyChooseMe.kicker);
    check('why-choose-me', 'Why Choose Me', 'Title Start', draft.whyChooseMe.titleStart);
    check('why-choose-me', 'Why Choose Me', 'Title Highlight', draft.whyChooseMe.titleHighlight);
    check('why-choose-me', 'Why Choose Me', 'Subtitle', draft.whyChooseMe.subtitle);
    check('why-choose-me', 'Why Choose Me', 'CTAs & Switcher Titles', `${draft.whyChooseMe.primaryCta} ${draft.whyChooseMe.secondaryCta} ${draft.whyChooseMe.switcherKicker} ${draft.whyChooseMe.switcherTitle} ${draft.whyChooseMe.switcherSubtitle} ${draft.whyChooseMe.bestSuitedForLabel} ${draft.whyChooseMe.baileyColPrefix} ${draft.whyChooseMe.bookButtonPrefix}`);
    check('why-choose-me', 'Why Choose Me', 'Matrix & Timeline Headers', `${draft.whyChooseMe.matrixTitle} ${draft.whyChooseMe.matrixSubtitle} ${draft.whyChooseMe.matrixColFeature} ${draft.whyChooseMe.matrixColBailey} ${draft.whyChooseMe.timelineKicker} ${draft.whyChooseMe.timelineTitle} ${draft.whyChooseMe.timelineSubtitle} ${draft.whyChooseMe.timelineBaileyLabel} ${draft.whyChooseMe.timelineRushLabel} ${draft.whyChooseMe.guaranteesKicker} ${draft.whyChooseMe.guaranteesTitle}`);
    draft.whyChooseMe.stats.forEach((st, idx) => {
      check('why-choose-me', 'Why Choose Me', `Stat #${idx + 1}`, `${st.value} ${st.label}`);
    });
    draft.whyChooseMe.competitors.forEach((c) => {
      check('why-choose-me', 'Why Choose Me', `Competitor: ${c.name}`, `${c.name} ${c.whatTheyAre} ${c.locationArea} ${c.typicalPriceLabel} ${c.bestSuitedFor} ${c.myWinHeadline} ${c.whyOverkillOrFrustrating.join(' ')} ${c.whyImBetter.join(' ')}`);
    });
    draft.whyChooseMe.matrixRows.forEach((r) => {
      check('why-choose-me', 'Why Choose Me', `Matrix Row: ${r.metric}`, `${r.metric} ${r.bailey} ${r.concept} ${r.dmValets} ${r.justCarCare} ${r.stanley} ${r.pelton}`);
    });
    draft.whyChooseMe.timelineSteps.forEach((s) => {
      check('why-choose-me', 'Why Choose Me', `Timeline: ${s.title}`, `${s.timeRange} ${s.title} ${s.myAction} ${s.elsewhere}`);
    });
    draft.whyChooseMe.guarantees.forEach((g) => {
      check('why-choose-me', 'Why Choose Me', `Promise: ${g.title}`, `${g.title} ${g.summary} ${g.details}`);
    });

    // Streets
    check('streets', 'Streets & Hours', 'Streets Card Title', draft.streetsCardTitle);
    check('streets', 'Streets & Hours', 'Streets Card Description', draft.streetsCardDescription);
    check('streets', 'Streets & Hours', 'Holiday Card Title', draft.holidayCardTitle);
    check('streets', 'Streets & Hours', 'Holiday Para 1', draft.holidayCardPara1);
    check('streets', 'Streets & Hours', 'Holiday Para 2', draft.holidayCardPara2);
    draft.streets.forEach((s) => {
      check('streets', 'Streets & Hours', `Street: ${s.name}`, `${s.name} ${s.shortName} ${s.estate} ${s.description} ${s.postcodeArea}`);
    });

    // Announcement Banner & Technical Difficulties Popup
    check('stats', 'Banners & Notice Popup', 'Announcement Text', draft.announcementBanner.text);
    check('stats', 'Banners & Notice Popup', 'Announcement Badge', draft.announcementBanner.badgeText);
    check('stats', 'Banners & Notice Popup', 'Announcement Link Label', draft.announcementBanner.linkText);
    check('stats', 'Banners & Notice Popup', 'Technical Difficulties Popup', `${draft.popups.techNoticeBadge} ${draft.popups.techNoticeTitle} ${draft.popups.techNoticeBody} ${draft.popups.techNoticeButton} bug maintenance`);

    // Gallery
    check('gallery', 'Gallery & Photos', 'Gallery Kicker', draft.pageHeaders.galleryKicker);
    check('gallery', 'Gallery & Photos', 'Gallery Title', draft.gallerySectionTitle);
    check('gallery', 'Gallery & Photos', 'Gallery Subtitle', draft.gallerySectionSubtitle);
    check('gallery', 'Gallery & Photos', 'Callout Title', draft.galleryCalloutTitle);
    check('gallery', 'Gallery & Photos', 'Callout Subtitle', draft.galleryCalloutSubtitle);
    check('gallery', 'Gallery & Photos', 'Slider & Before/After Labels', `${draft.popups.gallerySliderLabel} ${draft.popups.gallerySideBySideLabel} ${draft.popups.galleryBeforeLabel} ${draft.popups.galleryAfterLabel} ${draft.popups.galleryDragHint}`);
    draft.galleryShowcases.forEach((g) => {
      check('gallery', 'Gallery & Photos', `Showcase: ${g.label}`, `${g.title} ${g.beforeAlt} ${g.afterAlt} ${g.durationTag}`);
    });

    // Rules
    check('rules', 'Driveway Rules', 'Rules Go To Booking Button', draft.pageHeaders.rulesGoToBookingButton);
    draft.houseRules.forEach((r) => {
      check('rules', 'Driveway Rules', `Rule: ${r.title}`, `${r.title} ${r.detail} ${r.shortConsent}`);
    });

    // FAQs
    check('faqs', 'FAQs', 'Tap Open / Close Labels', `${draft.pageHeaders.faqTapOpenLabel} ${draft.pageHeaders.faqTapCloseLabel}`);
    draft.faqs.forEach((f) => {
      check('faqs', 'FAQs', `FAQ: ${f.question}`, `${f.question} ${f.answer}`);
    });

    // Booking & Portal
    Object.entries(draft.bookingFlow).forEach(([k, v]) => {
      if (k !== 'prepChecklist') {
        check('booking', 'Booking & Pass', `Booking Step/Button: ${k}`, v);
      }
    });
    Object.entries(draft.monzoPayment).forEach(([k, v]) => {
      check('booking', 'Booking & Pass', `In-App Payment & Confirm: ${k}`, String(v));
    });
    draft.bookingFlow.prepChecklist.forEach((item) => {
      check('booking', 'Booking & Pass', `Prep Step: ${item.label}`, `${item.label} ${item.detail}`);
    });
    [
      'bookKicker',
      'bookTitleStart',
      'bookTitleHighlight',
      'bookSubtitle',
      'bookSeatWarningText',
      'bookConfirmedTitle',
      'bookScreenshotTitle',
      'bookScreenshotBody',
      'bookServiceAreaTitle',
      'bookContactTitle',
      'clientLoginKicker',
      'clientLoginTitleStart',
      'clientLoginTitleHighlight',
      'clientLoginSubtitle',
      'clientLoginButton',
      'clientEditReviewsButton',
      'clientDeleteReviewsButton',
      'clientReviewsSectionTitle',
      'manageBookingKicker',
      'manageBookingTitleStart',
      'manageBookingTitleHighlight',
    ].forEach((k) => {
      check('booking', 'Booking & Pass', `Header: ${k}`, draft.pageHeaders[k as keyof typeof draft.pageHeaders]);
    });

    // Quiz, Weather & Car Checker Tools
    [
      'weatherKicker',
      'weatherTitleStart',
      'weatherTitleHighlight',
      'weatherSubtitle',
      'weatherRefreshButton',
      'weatherGreatBadge',
      'weatherOkayBadge',
      'weatherWetBadge',
      'weatherForecastTitle',
      'weatherAutoRefreshNote',
      'weatherMeteoPrompt',
      'weatherMeteoUrl',
      'weatherCtaTitle',
      'weatherCtaSubtitle',
      'carTypeBadgePrefix',
      'carTypeTitleStart',
      'carTypeTitleHighlight',
      'carTypeSubtitle',
      'carTypeSeatWarningTitle',
      'carTypeSeatWarningBody',
      'carTypeSearchPlaceholder',
      'carTypeCustomTitle',
      'quizKicker',
      'quizTitleStart',
      'quizTitleHighlight',
      'quizSubtitle',
    ].forEach((k) => {
      check('tools', 'Quiz & Weather', `Tool: ${k}`, draft.pageHeaders[k as keyof typeof draft.pageHeaders]);
    });
    check('tools', 'Quiz & Weather', 'Quiz Wait Time (seconds)', `${(draft.quizConfig.analyzeWaitMs / 1000).toFixed(1)}s`);
    draft.quizConfig.analyzingMessages.forEach((m, idx) => {
      check('tools', 'Quiz & Weather', `Quiz Spinner #${idx + 1}`, m);
    });
    draft.quizConfig.questions.forEach((q) => {
      check('tools', 'Quiz & Weather', `Quiz Q: ${q.stepTitle}`, `${q.stepTitle} ${q.prompt} ${q.helper} ${q.options.map((o) => `${o.label} ${o.hint}`).join(' ')}`);
    });

    // Contact & Legal
    check('contact', 'Contact & Legal', 'Email', draft.contact.email);
    check('contact', 'Contact & Legal', 'Telegram', draft.contact.telegramHandle);
    check('contact', 'Contact & Legal', 'Telegram Prefix', draft.popups.footerTelegramPrefix);
    check('contact', 'Contact & Legal', 'Footer Description', draft.footerDescription);
    check('contact', 'Contact & Legal', 'Footer Tagline', draft.footerTagline);
    check('contact', 'Contact & Legal', 'Legal Notice Note', draft.legalNoticeNote);
    check('contact', 'Contact & Legal', 'Legal Title & Updated Label', `${draft.pageHeaders.legalTitle} ${draft.pageHeaders.legalLastUpdatedLabel}`);
    Object.entries(draft.legalTerms).forEach(([k, v]) => {
      check('contact', 'Contact & Legal', `Legal: ${k}`, v);
    });

    // Nav, Titles & Search Bar
    Object.entries(draft.navLabels).forEach(([key, val]) => {
      check('nav', 'Nav, Titles & Search', `Nav / Button: ${key}`, val);
    });
    Object.entries(draft.pageTitles).forEach(([key, val]) => {
      check('nav', 'Nav, Titles & Search', `Browser Tab Title: ${key}`, val);
    });
    Object.entries(draft.searchBar).forEach(([key, val]) => {
      check('nav', 'Nav, Titles & Search', `Search Bar: ${key}`, Array.isArray(val) ? val.join(' ') : val);
    });
    check('nav', 'Nav, Titles & Search', 'Footer Pages Heading', draft.popups.footerPagesHeading);
    check('nav', 'Nav, Titles & Search', 'Footer Contact Heading', draft.popups.footerContactHeading);

    // Pages & Popups
    [
      'servicesKicker',
      'servicesComparisonTitle',
      'servicesZonesTitle',
      'servicesZonesSubtitle',
      'rulesKicker',
      'rulesTitleStart',
      'rulesTitleHighlight',
      'rulesSubtitle',
      'rulesSeatWarningTitle',
      'rulesSeatWarningBody',
      'rulesListTitle',
      'rulesListSubtitle',
      'rulesContactTitle',
      'rulesContactSubtitle',
      'reviewsKicker',
      'reviewsTitleStart',
      'reviewsTitleHighlight',
      'reviewsSubtitle',
      'reviewsFormTitle',
      'reviewsListTitle',
      'reviewsNoCommentsText',
      'reviewsSubmitButton',
      'faqKicker',
      'faqTitleStart',
      'faqTitleHighlight',
      'faqSubtitle',
      'faqCardKicker',
      'faqCardTitle',
      'faqCardSubtitle',
      'faqCtaTitle',
      'faqCtaSubtitle',
    ].forEach((key) => {
      check('pages', 'Pages & Popups', `Page Header: ${key}`, draft.pageHeaders[key as keyof typeof draft.pageHeaders]);
    });
    check(
      'pages',
      'Pages & Popups',
      'Intro White-Screen Animation & Welcome Popup',
      `${draft.popups.introBrandText} ${draft.popups.introBrandSymbol} ${draft.popups.introSubtitle} ${draft.popups.welcomeBadge} ${draft.popups.motionTitle} animation splash`,
    );
    Object.entries(draft.popups).forEach(([key, val]) => {
      check('pages', 'Pages & Popups', `Popup Text: ${key}`, val);
    });

    return matches;
  }, [draft, searchQuery]);

  const sectionTabs: { id: EditorSection; label: string; count?: number; icon: typeof Globe }[] = [
    { id: 'brand', label: 'Hero & Brand', icon: Sparkles },
    { id: 'nav', label: 'Nav, Titles & Search', icon: Layout },
    { id: 'services', label: 'Services & Pricing', icon: ListChecks },
    { id: 'zones', label: 'Interior Zones', count: draft.interiorZones.length, icon: Layers },
    { id: 'why-choose-me', label: 'Why Choose Me', count: draft.whyChooseMe.competitors.length, icon: Trophy },
    { id: 'streets', label: 'Streets & Hours', count: draft.streets.length, icon: MapPin },
    { id: 'stats', label: 'Banners & Notice Popup', icon: Megaphone },
    { id: 'gallery', label: 'Gallery & Photos', count: draft.galleryShowcases.length, icon: ImageIcon },
    { id: 'rules', label: 'Driveway Rules', count: draft.houseRules.length, icon: ShieldCheck },
    { id: 'faqs', label: 'FAQs', count: draft.faqs.length, icon: HelpCircle },
    { id: 'booking', label: 'Booking & Pass', icon: CalendarCheck },
    { id: 'tools', label: 'Quiz & Weather', icon: CloudSun },
    { id: 'pages', label: 'Pages & Popups', icon: FileText },
    { id: 'contact', label: 'Contact & Legal', icon: Scale },
  ];

  const techNoticeEditorCard = (
    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 border-2 border-amber-300 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-display text-sm font-extrabold text-amber-950 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-700" />
            <span>Technical Difficulties &amp; Bugs Pop-Up</span>
          </p>
          <p className="mt-0.5 text-xs text-amber-900">
            Shows a warning pop-up to visitors when they open your website explaining you are fixing bugs. Turn it off below once everything is fixed (remember to click Save &amp; Publish).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewTechNotice(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Pop-Up</span>
          </button>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={draft.popups.techNoticeEnabled}
              onChange={(e) =>
                updateDraft((p) => ({
                  ...p,
                  popups: {
                    ...p.popups,
                    techNoticeEnabled: e.target.checked,
                  },
                }))
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600" />
            <span className="ml-2 text-xs font-extrabold text-slate-900">
              {draft.popups.techNoticeEnabled ? 'ON (Showing to Visitors)' : 'OFF (Hidden)'}
            </span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-4">
          <label className="block text-[11px] font-bold text-slate-700">
            Badge Label
          </label>
          <input
            type="text"
            maxLength={50}
            value={draft.popups.techNoticeBadge}
            onChange={(e) =>
              updateDraft((p) => ({
                ...p,
                popups: { ...p.popups, techNoticeBadge: e.target.value },
              }))
            }
            placeholder="e.g. Website Notice"
            className="mt-1 w-full px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
          />
        </div>
        <div className="sm:col-span-8">
          <label className="block text-[11px] font-bold text-slate-700">
            Pop-Up Heading
          </label>
          <input
            type="text"
            maxLength={140}
            value={draft.popups.techNoticeTitle}
            onChange={(e) =>
              updateDraft((p) => ({
                ...p,
                popups: { ...p.popups, techNoticeTitle: e.target.value },
              }))
            }
            placeholder="e.g. Website Experiencing Technical Difficulties"
            className="mt-1 w-full px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700">
          Pop-Up Message (Explains bugs &amp; work in progress)
        </label>
        <textarea
          rows={3}
          maxLength={600}
          value={draft.popups.techNoticeBody}
          onChange={(e) =>
            updateDraft((p) => ({
              ...p,
              popups: { ...p.popups, techNoticeBody: e.target.value },
            }))
          }
          placeholder="Explain what is happening and what visitors should do..."
          className="mt-1 w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs leading-relaxed"
        />
      </div>

      <div>
        <label className="block text-[11px] font-bold text-slate-700">
          Close / Continue Button Text
        </label>
        <input
          type="text"
          maxLength={60}
          value={draft.popups.techNoticeButton}
          onChange={(e) =>
            updateDraft((p) => ({
              ...p,
              popups: { ...p.popups, techNoticeButton: e.target.value },
            }))
          }
          placeholder="e.g. Got It, Continue to Website"
          className="mt-1 w-full sm:max-w-xs px-3 py-1.5 rounded-lg border border-amber-300 bg-white text-xs font-bold"
        />
      </div>
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm border-2 border-emerald-300 rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_0_rgba(16,185,129,0.16)] space-y-6">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-400 to-blue-500 animate-gradient-flow"
      />

      {/* Top Header & Global Actions */}
      <div className="pt-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Full Website Editor</span>
            </h2>
            {dirty && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Edit literally every tiny detail across all 15 pages: Hero, bio stats, browser titles, search bar, Why Choose Me competitors, booking steps, confirmation pass, quiz questions, weather, gallery labels, rules, FAQs, popups, and legal headings!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-300 rounded-xl px-3 py-1.5">
              <span className="text-xs font-bold text-rose-900">Reset everything?</span>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleResetDefaults()}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.97 }}
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-[0_4px_0_0_rgba(4,120,87,0.28)] disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save & Publish Website'}</span>
          </motion.button>
        </div>
      </div>

      {savedMsg && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-xs sm:text-sm font-bold text-emerald-950 flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedMsg}</span>
          </span>
          <a
            href="#home"
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
          >
            View Home →
          </a>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-200 text-xs sm:text-sm font-bold text-red-900 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Instant Search Bar Across All Fields */}
      <div className="relative">
        <label htmlFor={searchInputId} className="sr-only">
          Search all editable website fields
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Quick search any field or word (e.g. 'Purdy', '180', '£10', 'vacuum', 'rain', 'Abbotside', 'seats', 'holiday')..."
            className="w-full pl-10 pr-9 py-2 rounded-xl border-2 border-slate-200 hover:border-emerald-300 focus:border-emerald-500 text-xs sm:text-sm bg-slate-50 focus:bg-white outline-hidden transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="mt-2 p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs">
            {searchResults.length === 0 ? (
              <p className="text-slate-500 font-medium">No fields matched &ldquo;{searchQuery}&rdquo;</p>
            ) : (
              <div>
                <p className="font-bold text-slate-700 mb-1.5">
                  Found {searchResults.length} matching field{searchResults.length === 1 ? '' : 's'}:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {searchResults.slice(0, 10).map((res, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setActiveSection(res.section);
                        setSearchQuery('');
                      }}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-800 text-[11px] font-medium flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <span className="font-bold text-emerald-700">{res.label}:</span>
                      <span>{res.field}</span>
                    </button>
                  ))}
                  {searchResults.length > 10 && (
                    <span className="text-[11px] text-slate-500 self-center">
                      +{searchResults.length - 10} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section Sub-Tabs (14 Comprehensive Categories) */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {sectionTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`text-[10px] font-mono font-extrabold px-1.5 py-0.2 rounded-full ${
                    active ? 'bg-emerald-800 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* =========================================================================
          SECTION 1: HERO & BRAND
      ========================================================================== */}
      {activeSection === 'brand' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Navbar Brand Name
              </label>
              <input
                type="text"
                maxLength={80}
                value={draft.brandName}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, brandName: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Full Business Name (Footer, Pass &amp; Legal)
              </label>
              <input
                type="text"
                maxLength={100}
                value={draft.businessFullName}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, businessFullName: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Hero Location Label
            </label>
            <input
              type="text"
              maxLength={80}
              value={draft.heroBadgeLocation}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, heroBadgeLocation: e.target.value }))
              }
              className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Hero Headline Start
              </label>
              <input
                type="text"
                maxLength={100}
                value={draft.heroHeadlineStart}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, heroHeadlineStart: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-blue-700">
                Hero Highlight Words
              </label>
              <input
                type="text"
                maxLength={100}
                value={draft.heroHeadlineHighlight}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, heroHeadlineHighlight: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-sky-300 text-sm bg-sky-50/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Hero Headline End
              </label>
              <input
                type="text"
                maxLength={100}
                value={draft.heroHeadlineEnd}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, heroHeadlineEnd: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Hero Intro Paragraph 1
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={draft.heroIntro1}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, heroIntro1: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Hero Intro Paragraph 2
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={draft.heroIntro2}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, heroIntro2: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

          {/* Promise Cards (Up to 6) */}
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                Home Page Highlight Cards ({draft.promiseCards.length}/6)
              </p>
              {draft.promiseCards.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      promiseCards: [
                        ...p.promiseCards,
                        {
                          id: `card-${Date.now()}`,
                          value: '5-Star Care',
                          label: 'Friendly driveway service',
                          useLiveBookingsCount: false,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Card</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.promiseCards.map((card, idx) => (
                <div
                  key={card.id || idx}
                  className="p-3.5 rounded-xl bg-white border border-sky-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      Card #{idx + 1}
                    </span>
                    {draft.promiseCards.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            promiseCards: p.promiseCards.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-[11px] font-bold text-rose-600 hover:text-rose-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    maxLength={50}
                    value={card.value}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.promiseCards];
                        next[idx] = {
                          ...next[idx],
                          value: e.target.value,
                          useLiveBookingsCount: false,
                        };
                        return { ...p, promiseCards: next };
                      })
                    }
                    placeholder="Big value (e.g. Starts at £10)"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={card.label}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.promiseCards];
                        next[idx] = { ...next[idx], label: e.target.value };
                        return { ...p, promiseCards: next };
                      })
                    }
                    placeholder="Subtitle text"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Section Headings & Bottom CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Home Services Section Title
              </label>
              <input
                type="text"
                maxLength={140}
                value={draft.servicesSectionTitle}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, servicesSectionTitle: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Home Services Section Subtitle
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.servicesSectionSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    servicesSectionSubtitle: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Bottom Banner Title
              </label>
              <input
                type="text"
                maxLength={140}
                value={draft.bottomCtaTitle}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, bottomCtaTitle: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Bottom Banner Subtitle
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.bottomCtaSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, bottomCtaSubtitle: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

          {/* Home Hero Image Captions & Sparkle Button */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
              Home Hero Car Photo Captions &amp; Sparkle Hint
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Sparkle Button Tooltip
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.popups.homeHeroSparkleTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, homeHeroSparkleTitle: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Hero Photo Overlay Caption
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={draft.popups.homeHeroImageCaption}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, homeHeroImageCaption: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Hero Photo Alt Text
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={draft.popups.homeHeroImageAlt}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, homeHeroImageAlt: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Experience Stats & AI Overview Context */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-950">
              Bailey Experience Stats &amp; AI Search Context
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">Age</label>
                <input
                  type="number"
                  min={5}
                  max={99}
                  value={draft.experienceStats.age}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      experienceStats: {
                        ...p.experienceStats,
                        age: Math.max(5, Math.min(99, Number(e.target.value) || 12)),
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">Season</label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.experienceStats.season}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      experienceStats: { ...p.experienceStats, season: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Cars Cleaned Count
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={draft.experienceStats.carsCleanedCount}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      experienceStats: {
                        ...p.experienceStats,
                        carsCleanedCount: Math.max(0, Math.min(10000, Number(e.target.value) || 0)),
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Satisfaction Rate Label
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.experienceStats.satisfactionRate}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      experienceStats: {
                        ...p.experienceStats,
                        satisfactionRate: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Experience Bio (also used by AI Search Overview)
              </label>
              <textarea
                rows={2}
                maxLength={600}
                value={draft.experienceStats.experienceBio}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    experienceStats: { ...p.experienceStats, experienceBio: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>

          {/* Seasonal Car Care Section (Home Page) */}
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wide text-blue-950">
                Seasonal Car Care Section (Home Page · 4 Seasons)
              </p>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.seasonalCare.enabled}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seasonalCare: { ...p.seasonalCare, enabled: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>Show on Home Page</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Section Kicker
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.seasonalCare.kicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seasonalCare: { ...p.seasonalCare, kicker: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Section Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.seasonalCare.sectionTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seasonalCare: { ...p.seasonalCare, sectionTitle: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Booking Button Text
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.seasonalCare.ctaButtonText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      seasonalCare: { ...p.seasonalCare, ctaButtonText: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Section Subtitle
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.seasonalCare.sectionSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    seasonalCare: { ...p.seasonalCare, sectionSubtitle: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {draft.seasonalCare.tips.map((tip, idx) => (
                <div
                  key={tip.id}
                  className="p-3.5 rounded-xl bg-white border border-sky-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900">
                      {tip.seasonName} ({tip.id})
                    </span>
                    <select
                      value={tip.recommendedPackageId}
                      onChange={(e) => {
                        const pkgId = e.target.value === '120' ? '120' : '180';
                        updateDraft((p) => {
                          const next = [...p.seasonalCare.tips];
                          next[idx] = { ...next[idx], recommendedPackageId: pkgId };
                          return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                        });
                      }}
                      className="px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold"
                    >
                      <option value="120">Recommend £10 Clean</option>
                      <option value="180">Recommend £15 Clean</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={30}
                      value={tip.seasonName}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.seasonalCare.tips];
                          next[idx] = { ...next[idx], seasonName: e.target.value };
                          return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                        })
                      }
                      placeholder="Season name"
                      className="px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                    />
                    <input
                      type="text"
                      maxLength={30}
                      value={tip.monthsLabel}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.seasonalCare.tips];
                          next[idx] = { ...next[idx], monthsLabel: e.target.value };
                          return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                        })
                      }
                      placeholder="Months (e.g. Dec – Feb)"
                      className="px-2.5 py-1 rounded border border-slate-300 text-xs"
                    />
                  </div>

                  <input
                    type="text"
                    maxLength={80}
                    value={tip.tipTitle}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.seasonalCare.tips];
                        next[idx] = { ...next[idx], tipTitle: e.target.value };
                        return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                      })
                    }
                    placeholder="Tip headline"
                    className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                  />

                  <textarea
                    rows={2}
                    maxLength={320}
                    value={tip.tipSummary}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.seasonalCare.tips];
                        next[idx] = { ...next[idx], tipSummary: e.target.value };
                        return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                      })
                    }
                    placeholder="Seasonal tip summary"
                    className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs"
                  />

                  <input
                    type="text"
                    maxLength={140}
                    value={tip.quickAction}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.seasonalCare.tips];
                        next[idx] = { ...next[idx], quickAction: e.target.value };
                        return { ...p, seasonalCare: { ...p.seasonalCare, tips: next } };
                      })
                    }
                    placeholder="Quick driveway habit"
                    className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: SERVICES & PRICING
      ========================================================================== */}
      {activeSection === 'services' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {draft.packages.map((pkg, pkgIdx) => (
              <div
                key={pkg.id}
                className="p-5 rounded-2xl border-2 border-sky-200 bg-sky-50/40 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="font-display text-base font-extrabold text-slate-900">
                    Package #{pkgIdx + 1} ({pkg.id} min tier)
                  </p>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white border border-sky-200 text-sky-800">
                    £{pkg.priceGBP} · {pkg.durationMinutes}m
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Price (£ GBP)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={500}
                      value={pkg.priceGBP}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = {
                            ...next[pkgIdx],
                            priceGBP: Math.max(0, Math.min(500, Number(e.target.value) || 0)),
                          };
                          return { ...p, packages: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Duration (Minutes)
                    </label>
                    <input
                      type="number"
                      min={30}
                      max={480}
                      value={pkg.durationMinutes}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = {
                            ...next[pkgIdx],
                            durationMinutes: Math.max(
                              30,
                              Math.min(480, Number(e.target.value) || 120),
                            ),
                          };
                          return { ...p, packages: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Package Heading
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={pkg.name}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = { ...next[pkgIdx], name: e.target.value };
                          return { ...p, packages: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Tier Badge Label
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={pkg.tierLabel}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = { ...next[pkgIdx], tierLabel: e.target.value };
                          return { ...p, packages: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex-1 min-w-[160px]">
                    <label className="block text-[11px] font-bold text-slate-700">
                      Short Title (Booking selector)
                    </label>
                    <input
                      type="text"
                      maxLength={50}
                      value={pkg.shortTitle}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = { ...next[pkgIdx], shortTitle: e.target.value };
                          return { ...p, packages: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 pt-4 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pkg.electricSeatCleaner}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.packages];
                          next[pkgIdx] = {
                            ...next[pkgIdx],
                            electricSeatCleaner: e.target.checked,
                          };
                          return { ...p, packages: next };
                        })
                      }
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span>Electric seat cleaner included</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    Package Summary
                  </label>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={pkg.summary}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.packages];
                        next[pkgIdx] = { ...next[pkgIdx], summary: e.target.value };
                        return { ...p, packages: next };
                      })
                    }
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    Highlights (one bullet per line)
                  </label>
                  <textarea
                    rows={4}
                    value={pkg.highlights.join('\n')}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.packages];
                        next[pkgIdx] = {
                          ...next[pkgIdx],
                          highlights: e.target.value.split('\n').filter((h) => h.trim().length > 0).slice(0, 10),
                        };
                        return { ...p, packages: next };
                      })
                    }
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    Not Included / Limitations (one per line, optional)
                  </label>
                  <textarea
                    rows={2}
                    value={(pkg.limitations || []).join('\n')}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.packages];
                        next[pkgIdx] = {
                          ...next[pkgIdx],
                          limitations: e.target.value.split('\n').filter((l) => l.trim().length > 0).slice(0, 10),
                        };
                        return { ...p, packages: next };
                      })
                    }
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Comparison Table with Add & Remove Row Capabilities */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                  Quick Comparison Table Rows ({draft.comparisonRows.length}/25)
                </p>
                <p className="text-[11px] text-slate-500">
                  Shown side-by-side on What I Clean and Self-Assessment Quiz.
                </p>
              </div>
              {draft.comparisonRows.length < 25 && (
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      comparisonRows: [
                        ...p.comparisonRows,
                        {
                          feature: 'New Feature or Zone',
                          basic: 'Quick wipe',
                          deep: 'Full deep extraction',
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {draft.comparisonRows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-xl bg-white border border-slate-200 items-center"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500">
                      Feature Name
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={row.feature}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.comparisonRows];
                          next[rIdx] = { ...next[rIdx], feature: e.target.value };
                          return { ...p, comparisonRows: next };
                        })
                      }
                      placeholder="Feature"
                      className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500">
                      120 Min Clean (£10)
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={row.basic}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.comparisonRows];
                          next[rIdx] = { ...next[rIdx], basic: e.target.value };
                          return { ...p, comparisonRows: next };
                        })
                      }
                      placeholder="Basic tier"
                      className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[10px] font-bold text-slate-500">
                      180 Min Clean (£15)
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={row.deep}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.comparisonRows];
                          next[rIdx] = { ...next[rIdx], deep: e.target.value };
                          return { ...p, comparisonRows: next };
                        })
                      }
                      placeholder="Full tier"
                      className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {draft.comparisonRows.length > 1 && (
                      <button
                        type="button"
                        aria-label="Remove comparison row"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            comparisonRows: p.comparisonRows.filter((_, i) => i !== rIdx),
                          }))
                        }
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 3: INTERIOR ZONES (NEW & FULLY EDITABLE)
      ========================================================================== */}
      {activeSection === 'zones' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
            <div>
              <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-600" />
                <span>Interior Cleaning Zones ({draft.interiorZones.length}/20)</span>
              </h3>
              <p className="mt-0.5 text-xs text-amber-900">
                These 8 specific zones power the interactive accordion on the &ldquo;What I Clean&rdquo; page. You can customize descriptions, care warnings, and add or remove zones.
              </p>
            </div>
            {draft.interiorZones.length < 20 && (
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    interiorZones: [
                      ...p.interiorZones,
                      {
                        id: `zone-${Date.now()}`,
                        name: 'New Custom Zone',
                        clean120: 'Standard surface wipe with microfiber cloth and natural cleaner.',
                        clean180: 'Detailed deep vacuuming with soft brush attachment and stain extraction.',
                        careNote: 'Safe on all car interior trims and surfaces.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer shrink-0 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Zone</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {draft.interiorZones.map((zone, zIdx) => (
              <div
                key={zone.id || zIdx}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                      Zone #{zIdx + 1}
                    </span>
                    <span className="text-xs font-extrabold text-slate-800">
                      {zone.name || 'Unnamed Zone'}
                    </span>
                  </div>
                  {draft.interiorZones.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          interiorZones: p.interiorZones.filter((_, i) => i !== zIdx),
                        }))
                      }
                      className="text-xs font-bold text-rose-600 hover:text-rose-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Zone Display Name
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={zone.name}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.interiorZones];
                          next[zIdx] = { ...next[zIdx], name: e.target.value };
                          return { ...p, interiorZones: next };
                        })
                      }
                      placeholder="e.g. Seats, Dashboard, Floor Mats"
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">
                      Zone Identifier (Slug)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={zone.id}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.interiorZones];
                          next[zIdx] = {
                            ...next[zIdx],
                            id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '-'),
                          };
                          return { ...p, interiorZones: next };
                        })
                      }
                      placeholder="e.g. seats, dashboard"
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-sky-800">
                      What I do during 120-Minute Clean (£10)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={zone.clean120}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.interiorZones];
                          next[zIdx] = { ...next[zIdx], clean120: e.target.value };
                          return { ...p, interiorZones: next };
                        })
                      }
                      placeholder="Describe what is cleaned in 120 mins"
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50/40 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800">
                      What I do during 180-Minute Clean (£15)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={zone.clean180}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.interiorZones];
                          next[zIdx] = { ...next[zIdx], clean180: e.target.value };
                          return { ...p, interiorZones: next };
                        })
                      }
                      placeholder="Describe deep clean & stain removal for 180 mins"
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/40 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700">
                    Care Note / Safety Notice
                  </label>
                  <input
                    type="text"
                    maxLength={450}
                    value={zone.careNote}
                    onChange={(e) =>
                      updateDraft((p) => {
                        const next = [...p.interiorZones];
                        next[zIdx] = { ...next[zIdx], careNote: e.target.value };
                        return { ...p, interiorZones: next };
                      })
                    }
                    placeholder="e.g. Never spray Purdy & Figg directly onto switches..."
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION: WHY CHOOSE ME
      ========================================================================== */}
      {activeSection === 'why-choose-me' && (
        <WhyChooseMeEditorSection draft={draft} updateDraft={updateDraft} />
      )}

      {/* =========================================================================
          SECTION 4: STREETS & HOLIDAY HOURS
      ========================================================================== */}
      {activeSection === 'streets' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-blue-900">
                Covered Streets Card Copy
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Card Heading
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.streetsCardTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, streetsCardTitle: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Card Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={draft.streetsCardDescription}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      streetsCardDescription: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
                Holiday Hours Card Copy
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Card Heading
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.holidayCardTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, holidayCardTitle: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Paragraph 1
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={draft.holidayCardPara1}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, holidayCardPara1: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Paragraph 2
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={draft.holidayCardPara2}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, holidayCardPara2: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-slate-900">
                Eligible Streets ({draft.streets.length}/10)
              </p>
              {draft.streets.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      streets: [
                        ...p.streets,
                        {
                          id: `street-${Date.now()}`,
                          name: 'New Street Close',
                          shortName: 'New Street',
                          estate: 'Urpeth Grange, Ouston, Chester-le-Street, UK',
                          lat: 54.885,
                          lng: -1.613,
                          postcodeArea: 'DH2',
                          description: 'Residential street in Urpeth Grange',
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Street</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {draft.streets.map((street, idx) => (
                <div
                  key={street.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Full Street Name
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={street.name}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = { ...next[idx], name: e.target.value };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Short Name
                    </label>
                    <input
                      type="text"
                      maxLength={30}
                      value={street.shortName}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = { ...next[idx], shortName: e.target.value };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Postcode
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={street.postcodeArea}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = { ...next[idx], postcodeArea: e.target.value };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Area
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={street.description}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = { ...next[idx], description: e.target.value };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {draft.streets.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${street.name}`}
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            streets: p.streets.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="sm:col-span-6">
                    <label className="block text-[10px] font-bold text-slate-500">
                      Estate / Address Context
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={street.estate}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = { ...next[idx], estate: e.target.value };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-0.5 w-full px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={street.lat}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = {
                            ...next[idx],
                            lat: Number.isFinite(Number(e.target.value))
                              ? Number(e.target.value)
                              : next[idx].lat,
                          };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-0.5 w-full px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={street.lng}
                      onChange={(e) =>
                        updateDraft((p) => {
                          const next = [...p.streets];
                          next[idx] = {
                            ...next[idx],
                            lng: Number.isFinite(Number(e.target.value))
                              ? Number(e.target.value)
                              : next[idx].lng,
                          };
                          return { ...p, streets: next };
                        })
                      }
                      className="mt-0.5 w-full px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 5: LIVE ANNOUNCEMENT BANNER
      ========================================================================== */}
      {activeSection === 'stats' && (
        <div className="space-y-6">
          {/* Live Top Site Announcement Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 border-2 border-indigo-200 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-extrabold text-indigo-950 flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-indigo-600" />
                  <span>Live Site Announcement Banner</span>
                </p>
                <p className="mt-0.5 text-xs text-indigo-800">
                  Displays an eye-catching banner at the top of every page with a custom message and action button.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.announcementBanner.enabled}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcementBanner: {
                        ...p.announcementBanner,
                        enabled: e.target.checked,
                      },
                    }))
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
                <span className="ml-2 text-xs font-bold text-slate-800">
                  {draft.announcementBanner.enabled ? 'Enabled (Showing)' : 'Disabled'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-700">
                  Badge Pill Text
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.announcementBanner.badgeText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcementBanner: {
                        ...p.announcementBanner,
                        badgeText: e.target.value,
                      },
                    }))
                  }
                  placeholder="e.g. HOLIDAY UPDATE"
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div className="sm:col-span-9">
                <label className="block text-[11px] font-bold text-slate-700">
                  Banner Announcement Text
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={draft.announcementBanner.text}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcementBanner: {
                        ...p.announcementBanner,
                        text: e.target.value,
                      },
                    }))
                  }
                  placeholder="e.g. Summer holiday slots filling fast! Only 2 bookings left for this Friday."
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Button Action Label
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.announcementBanner.linkText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcementBanner: {
                        ...p.announcementBanner,
                        linkText: e.target.value,
                      },
                    }))
                  }
                  placeholder="e.g. Book a Slot"
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Button Destination Page
                </label>
                <select
                  value={draft.announcementBanner.linkPage}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcementBanner: {
                        ...p.announcementBanner,
                        linkPage: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                >
                  {AVAILABLE_PAGES.map((page) => (
                    <option key={page.id} value={page.id}>
                      {page.label} (#{page.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {techNoticeEditorCard}
        </div>
      )}

      {/* =========================================================================
          SECTION 6: GALLERY & BEFORE / AFTER SHOWCASES
      ========================================================================== */}
      {activeSection === 'gallery' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Gallery Section Title
              </label>
              <input
                type="text"
                maxLength={120}
                value={draft.gallerySectionTitle}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, gallerySectionTitle: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Gallery Section Subtitle
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.gallerySectionSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    gallerySectionSubtitle: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Gallery Bottom Callout Title
              </label>
              <input
                type="text"
                maxLength={140}
                value={draft.galleryCalloutTitle}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, galleryCalloutTitle: e.target.value }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Gallery Bottom Callout Subtitle
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.galleryCalloutSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    galleryCalloutSubtitle: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-slate-900">
                Before &amp; After Showcase Items ({draft.galleryShowcases.length}/10)
              </p>
              {draft.galleryShowcases.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((p) => ({
                      ...p,
                      galleryShowcases: [
                        ...p.galleryShowcases,
                        {
                          id: `showcase-${Date.now()}`,
                          label: 'Custom Area',
                          title: 'Spotless Interior Transformation',
                          beforeAlt: 'Before cleaning: dust, stains, and debris',
                          afterAlt: 'After cleaning: pristine condition and vacuum striped',
                          durationTag: '180 mins (£15)',
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Showcase Pair</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              {draft.galleryShowcases.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-cyan-100 text-cyan-900">
                      Showcase #{idx + 1}
                    </span>
                    {draft.galleryShowcases.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            galleryShowcases: p.galleryShowcases.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-xs font-bold text-rose-600 hover:text-rose-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Area Tab Label
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={item.label}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], label: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        placeholder="e.g. Front Cabin & Floor"
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Showcase Title
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={item.title}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        placeholder="e.g. Driver Seat, Sill & Footwell"
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Duration Tag
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={item.durationTag}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], durationTag: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        placeholder="e.g. 180 mins (£15)"
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Before Photo Alt / Description
                      </label>
                      <textarea
                        rows={2}
                        maxLength={250}
                        value={item.beforeAlt}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], beforeAlt: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        After Photo Alt / Description
                      </label>
                      <textarea
                        rows={2}
                        maxLength={250}
                        value={item.afterAlt}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], afterAlt: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Custom Before Image URL (optional — leave blank for built-in photo)
                      </label>
                      <input
                        type="url"
                        maxLength={500}
                        value={item.beforeImageUrl || ''}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], beforeImageUrl: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        placeholder="https://... (optional)"
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">
                        Custom After Image URL (optional — leave blank for built-in photo)
                      </label>
                      <input
                        type="url"
                        maxLength={500}
                        value={item.afterImageUrl || ''}
                        onChange={(e) =>
                          updateDraft((p) => {
                            const next = [...p.galleryShowcases];
                            next[idx] = { ...next[idx], afterImageUrl: e.target.value };
                            return { ...p, galleryShowcases: next };
                          })
                        }
                        placeholder="https://... (optional)"
                        className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gallery Controls & Labels */}
          <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-cyan-950">
              Gallery Page Kicker, Slider Toggle &amp; Before/After Badges
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Gallery Kicker</label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.pageHeaders.galleryKicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, galleryKicker: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Slider Label</label>
                <input
                  type="text"
                  maxLength={50}
                  value={draft.popups.gallerySliderLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, gallerySliderLabel: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Side-by-Side</label>
                <input
                  type="text"
                  maxLength={50}
                  value={draft.popups.gallerySideBySideLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, gallerySideBySideLabel: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">BEFORE Badge</label>
                <input
                  type="text"
                  maxLength={30}
                  value={draft.popups.galleryBeforeLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, galleryBeforeLabel: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">AFTER Badge</label>
                <input
                  type="text"
                  maxLength={30}
                  value={draft.popups.galleryAfterLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, galleryAfterLabel: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Drag Hint</label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.popups.galleryDragHint}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, galleryDragHint: e.target.value },
                    }))
                  }
                  className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 7: DRIVEWAY RULES
      ========================================================================== */}
      {activeSection === 'rules' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-slate-900">
              Driveway Rules ({draft.houseRules.length}/15)
            </p>
            {draft.houseRules.length < 15 && (
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    houseRules: [
                      ...p.houseRules,
                      {
                        number: String(p.houseRules.length + 1).padStart(2, '0'),
                        title: 'New driveway rule',
                        detail: 'Explain what customers need to do before you arrive.',
                        shortConsent: 'I agree to follow this rule.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Rule</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {draft.houseRules.map((rule, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-violet-700">
                    Rule {String(idx + 1).padStart(2, '0')}
                  </span>
                  {draft.houseRules.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((p) => ({
                          ...p,
                          houseRules: p.houseRules
                            .filter((_, i) => i !== idx)
                            .map((r, rIdx) => ({
                              ...r,
                              number: String(rIdx + 1).padStart(2, '0'),
                            })),
                        }))
                      }
                      className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={rule.title}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.houseRules];
                      next[idx] = { ...next[idx], title: e.target.value };
                      return { ...p, houseRules: next };
                    })
                  }
                  placeholder="Rule title"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
                <textarea
                  rows={2}
                  maxLength={450}
                  value={rule.detail}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.houseRules];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      return { ...p, houseRules: next };
                    })
                  }
                  placeholder="Full explanation shown on Rules page"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <input
                  type="text"
                  maxLength={220}
                  value={rule.shortConsent}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.houseRules];
                      next[idx] = { ...next[idx], shortConsent: e.target.value };
                      return { ...p, houseRules: next };
                    })
                  }
                  placeholder="Booking page checkbox consent text"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Rules &ldquo;Go to Booking&rdquo; Button Text
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.pageHeaders.rulesGoToBookingButton}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: {
                        ...p.pageHeaders,
                        rulesGoToBookingButton: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Rules Contact Box Heading
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.rulesContactTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesContactTitle: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
            </div>
          </div>
        )}

      {/* =========================================================================
          SECTION 8: FAQs
      ========================================================================== */}
      {activeSection === 'faqs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-slate-900">
              Frequently Asked Questions ({draft.faqs.length}/25)
            </p>
            {draft.faqs.length < 25 && (
              <button
                type="button"
                onClick={() =>
                  updateDraft((p) => ({
                    ...p,
                    faqs: [
                      ...p.faqs,
                      {
                        id: `faq-${Date.now()}`,
                        question: 'New question?',
                        answer: 'Write your helpful answer here.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            {draft.faqs.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-blue-700">
                    FAQ #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        faqs: p.faqs.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={200}
                  value={item.question}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.faqs];
                      next[idx] = { ...next[idx], question: e.target.value };
                      return { ...p, faqs: next };
                    })
                  }
                  placeholder="Question"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
                <textarea
                  rows={3}
                  maxLength={650}
                  value={item.answer}
                  onChange={(e) =>
                    updateDraft((p) => {
                      const next = [...p.faqs];
                      next[idx] = { ...next[idx], answer: e.target.value };
                      return { ...p, faqs: next };
                    })
                  }
                  placeholder="Answer"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                &ldquo;Tap to open&rdquo; Hint Label
              </label>
              <input
                type="text"
                maxLength={40}
                value={draft.pageHeaders.faqTapOpenLabel}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    pageHeaders: { ...p.pageHeaders, faqTapOpenLabel: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                &ldquo;Tap to close&rdquo; Hint Label
              </label>
              <input
                type="text"
                maxLength={40}
                value={draft.pageHeaders.faqTapCloseLabel}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    pageHeaders: { ...p.pageHeaders, faqTapCloseLabel: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION: BOOKING FLOW & CLIENT PORTAL
      ========================================================================== */}
      {activeSection === 'booking' && (
        <BookingFlowEditorSection draft={draft} updateDraft={updateDraft} />
      )}

      {/* =========================================================================
          SECTION: QUIZ, WEATHER & CAR CHECKER TOOLS
      ========================================================================== */}
      {activeSection === 'tools' && (
        <ToolsEditorSection draft={draft} updateDraft={updateDraft} />
      )}

      {/* =========================================================================
          SECTION 9: CONTACT, FOOTER & FULL LEGAL TERMS
      ========================================================================== */}
      {activeSection === 'contact' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Public Contact Email
              </label>
              <input
                type="email"
                maxLength={100}
                value={draft.contact.email}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, email: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Telegram Handle
              </label>
              <input
                type="text"
                maxLength={50}
                value={draft.contact.telegramHandle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, telegramHandle: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">
                Telegram Link URL
              </label>
              <input
                type="url"
                maxLength={120}
                value={draft.contact.telegramUrl}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, telegramUrl: e.target.value },
                  }))
                }
                className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
              />
            </div>
          </div>

            <div className="pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Footer &amp; Rules &ldquo;Telegram:&rdquo; Prefix
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.popups.footerTelegramPrefix}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, footerTelegramPrefix: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
                />
              </div>
            </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Footer Description
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={draft.footerDescription}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, footerDescription: e.target.value }))
              }
              className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Footer Bottom Tagline
            </label>
            <input
              type="text"
              maxLength={300}
              value={draft.footerTagline}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, footerTagline: e.target.value }))
              }
              className="mt-1 w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm bg-white"
            />
          </div>

          {/* Full Legal & Policy Clauses (Both Headings 1-7 and Body Paragraphs + Copyright) */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800 flex items-center gap-2">
              <Scale className="w-4 h-4 text-slate-600" />
              <span>Legal Notice Headings 1–7, Policy Clauses &amp; Copyright Line</span>
            </p>

            {(
              [
                ['heading1', 'generalInfo', 'Section 1 Heading & General Info'],
                ['heading2', 'vehicleLimitations', 'Section 2 Heading & 5-Seat Limit Clause'],
                ['heading3', 'paymentTerms', 'Section 3 Heading & In-App Payment Clause'],
                ['heading4', 'drivewayLiability', 'Section 4 Heading & Driveway Liability Clause'],
                ['heading5', 'cancellationPolicy', 'Section 5 Heading & Cancellation Policy'],
                ['heading6', 'weatherPolicy', 'Section 6 Heading & Weather Policy'],
                ['heading7', 'governingLaw', 'Section 7 Heading & Governing Law Clause'],
              ] as const
            ).map(([headingKey, bodyKey, label]) => (
              <div key={headingKey} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                <label className="block text-[11px] font-extrabold text-slate-700">{label}</label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.legalTerms[headingKey]}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      legalTerms: { ...p.legalTerms, [headingKey]: e.target.value },
                    }))
                  }
                  placeholder="Section heading"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold"
                />
                <textarea
                  rows={2}
                  maxLength={bodyKey === 'governingLaw' ? 500 : 1000}
                  value={draft.legalTerms[bodyKey]}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      legalTerms: { ...p.legalTerms, [bodyKey]: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Legal Page Document Title
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.pageHeaders.legalTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, legalTitle: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Legal Page Updated Date Text
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={draft.pageHeaders.legalLastUpdatedLabel}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: {
                        ...p.pageHeaders,
                        legalLastUpdatedLabel: e.target.value,
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Copyright Suffix Text
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={draft.legalTerms.copyrightText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      legalTerms: { ...p.legalTerms, copyrightText: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700">
                Extra Legal Operator Note (shown in Section 1)
              </label>
              <textarea
                rows={2}
                maxLength={1000}
                value={draft.legalNoticeNote}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, legalNoticeNote: e.target.value }))
                }
                className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 10: NAV MENU, BUTTON LABELS, PAGE TITLES & SEARCH BAR
      ========================================================================== */}
      {activeSection === 'nav' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-blue-950">
              Top Navigation Bar Links
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {(
                [
                  ['home', 'Home Link'],
                  ['services', 'Services Link'],
                  ['whyChooseMe', 'Why Choose Me Link'],
                  ['gallery', 'Gallery Link'],
                  ['carType', 'Car Type Link'],
                  ['quiz', 'Quiz Link'],
                  ['weather', 'Weather Link'],
                  ['rules', 'Rules Link'],
                  ['faq', 'FAQs Link'],
                  ['reviews', 'Reviews Link'],
                  ['clientLogin', 'Client Log In'],
                  ['ownerLogin', 'Owner Log In'],
                  ['legal', 'Legal Link'],
                  ['websiteCode', 'Website Code Link'],
                  ['websiteMadeWith', 'Website Made With Link'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] font-bold text-slate-700">
                    {label}
                  </label>
                  <input
                    type="text"
                    maxLength={50}
                    value={draft.navLabels[key]}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        navLabels: { ...p.navLabels, [key]: e.target.value },
                      }))
                    }
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
              Action Buttons, Micro-Labels &amp; Footer Headings
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(
                [
                  ['bookCta', 'Main Navbar / Banner "Book a Clean" Button'],
                  ['shareButton', 'Navbar Share Button Label'],
                  ['searchButton', 'Navbar Search Toggle Label'],
                  ['volumeOnLabel', 'Music Toggle "Volume On" Label'],
                  ['volumeOffLabel', 'Music Toggle "Volume Off" Label'],
                  ['darkModeLabel', 'Theme Toggle "Dark" Label'],
                  ['lightModeLabel', 'Theme Toggle "Light" Label'],
                  ['homeHeroPrimaryCta', 'Home Hero Button #1 (Blue)'],
                  ['homeHeroCarTypeCta', 'Home Hero Button #2 (Purple)'],
                  ['homeHeroServicesCta', 'Home Hero Button #3 (Yellow)'],
                  ['homeServicesQuizButton', 'Home Services Quiz Pill Button'],
                  ['homeServicesCompareLink', 'Home Services "Compare every detail" Link'],
                  ['homePackageCtaPrefix', 'Package "Check Street & Book" Button Prefix'],
                  ['homeStreetsMaxSeatsSuffix', 'Home Streets Card "Max 5 seats" Badge'],
                  ['homeBottomRulesPrefix', 'Home Bottom Banner "Read" Prefix'],
                  ['footerShareLabel', 'Footer "Share website" Link Label'],
                  ['footerRulesSuffix', 'Footer Rules Link Suffix (& Service Area)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] font-bold text-slate-700">
                    {label}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.navLabels[key]}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        navLabels: { ...p.navLabels, [key]: e.target.value },
                      }))
                    }
                    className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                  />
                </div>
              ))}
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Footer &ldquo;Pages&rdquo; Column Heading
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.popups.footerPagesHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, footerPagesHeading: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Footer &ldquo;Contact&rdquo; Column Heading
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.popups.footerContactHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, footerContactHeading: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* Browser Tab Titles for All 15 Routes */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
              Browser Tab Titles (Document Title for Every Page)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {(
                [
                  ['services', 'Services Tab'],
                  ['whyChooseMe', 'Why Choose Me Tab'],
                  ['gallery', 'Gallery Tab'],
                  ['rules', 'Rules Tab'],
                  ['faq', 'FAQs Tab'],
                  ['reviews', 'Reviews Tab'],
                  ['weather', 'Weather Tab'],
                  ['carType', 'Car Type Tab'],
                  ['quiz', 'Quiz Tab'],
                  ['book', 'Book Tab'],
                  ['manageBooking', 'Manage Booking Tab'],
                  ['clientLogin', 'Client Log In Tab'],
                  ['ownerLogin', 'Owner Log In Tab'],
                  ['legal', 'Legal Tab'],
                  ['websiteCode', 'Website Code Tab'],
                  ['websiteMadeWith', 'Website Made With Tab'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[10px] font-bold text-slate-600">{label}</label>
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.pageTitles[key]}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageTitles: { ...p.pageTitles, [key]: e.target.value },
                      }))
                    }
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Google-Style AI Search Bar Text & Blocked Content Warning */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
              Top Google-Style AI Search Bar &amp; Blocked Content Popup
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {(
                [
                  ['placeholder', 'Search Input Placeholder', 160],
                  ['submitButton', 'Search Submit Button', 40],
                  ['emptyHint', 'Empty Input Hint', 100],
                  ['typingHintPrefix', 'Typing Prompt Prefix', 80],
                  ['popularHeading', 'Popular Chips Heading', 80],
                  ['aiOverviewTitle', 'AI Overview Card Title', 60],
                  ['aiLoadingLabel', 'AI Generating Text', 80],
                  ['peopleAlsoHeading', 'People Also Ask Heading', 80],
                  ['organicDomainLabel', 'Organic Result Domain Label', 80],
                  ['blockedTitle', 'Blocked Popup Header', 60],
                  ['blockedHeadline', 'Blocked Popup Main Headline', 140],
                  ['blockedOkButton', 'Blocked Popup OK Button', 40],
                ] as const
              ).map(([key, label, maxLen]) => (
                <div key={key} className="bg-white p-2 rounded-lg border border-indigo-200">
                  <label className="block text-[10px] font-bold text-slate-600">{label}</label>
                  <input
                    type="text"
                    maxLength={maxLen}
                    value={draft.searchBar[key]}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        searchBar: { ...p.searchBar, [key]: e.target.value },
                      }))
                    }
                    className="mt-0.5 w-full px-2 py-1 rounded border border-slate-300 text-xs"
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Blocked Popup Body Message
                </label>
                <textarea
                  rows={2}
                  maxLength={320}
                  value={draft.searchBar.blockedBody}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      searchBar: { ...p.searchBar, blockedBody: e.target.value },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700">
                  Popular Search Chips (one chip per line, up to 12)
                </label>
                <textarea
                  rows={3}
                  value={draft.searchBar.popularChips.join('\n')}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      searchBar: {
                        ...p.searchBar,
                        popularChips: e.target.value
                          .split('\n')
                          .map((x) => x.trim().slice(0, 60))
                          .filter((x) => x.length > 0)
                          .slice(0, 12),
                      },
                    }))
                  }
                  className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 11: SUB-PAGE HEADERS (Services, Rules, Reviews, FAQs) & ALL POPUPS
      ========================================================================== */}
      {activeSection === 'pages' && (
        <div className="space-y-6">
          {techNoticeEditorCard}

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
              Page Headers (What I Clean, Rules, Reviews, FAQs)
            </p>

            {/* What I Clean */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <p className="text-xs font-extrabold text-blue-700">What I Clean Page</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.servicesKicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, servicesKicker: e.target.value },
                    }))
                  }
                  placeholder="Top small kicker"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.servicesComparisonTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, servicesComparisonTitle: e.target.value },
                    }))
                  }
                  placeholder="Comparison table title"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={draft.pageHeaders.servicesZonesTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, servicesZonesTitle: e.target.value },
                    }))
                  }
                  placeholder="Zones section heading"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={300}
                  value={draft.pageHeaders.servicesZonesSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, servicesZonesSubtitle: e.target.value },
                    }))
                  }
                  placeholder="Zones section subtitle"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Rules Page Headers */}
            <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
              <p className="text-xs font-extrabold text-violet-700">Rules Page Copy</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.rulesKicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesKicker: e.target.value },
                    }))
                  }
                  placeholder="Kicker"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={draft.pageHeaders.rulesTitleStart}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesTitleStart: e.target.value },
                    }))
                  }
                  placeholder="Title start"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={draft.pageHeaders.rulesTitleHighlight}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesTitleHighlight: e.target.value },
                    }))
                  }
                  placeholder="Title highlight"
                  className="px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/40 text-xs font-bold"
                />
              </div>
              <input
                type="text"
                maxLength={400}
                value={draft.pageHeaders.rulesSubtitle}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    pageHeaders: { ...p.pageHeaders, rulesSubtitle: e.target.value },
                  }))
                }
                placeholder="Subtitle"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  maxLength={140}
                  value={draft.pageHeaders.rulesSeatWarningTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesSeatWarningTitle: e.target.value },
                    }))
                  }
                  placeholder="5-seat warning title"
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={400}
                  value={draft.pageHeaders.rulesSeatWarningBody}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesSeatWarningBody: e.target.value },
                    }))
                  }
                  placeholder="5-seat warning description"
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs"
                />
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.rulesListTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesListTitle: e.target.value },
                    }))
                  }
                  placeholder="Rules section heading"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={300}
                  value={draft.pageHeaders.rulesListSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesListSubtitle: e.target.value },
                    }))
                  }
                  placeholder="Rules section subtitle"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.rulesContactTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesContactTitle: e.target.value },
                    }))
                  }
                  placeholder="Rules contact heading"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={200}
                  value={draft.pageHeaders.rulesContactSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, rulesContactSubtitle: e.target.value },
                    }))
                  }
                  placeholder="Rules contact subtitle"
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Reviews & FAQs Headers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Reviews Page */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                <p className="text-xs font-extrabold text-pink-700">Reviews Page</p>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.reviewsKicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, reviewsKicker: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  placeholder="Kicker"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.reviewsTitleStart}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsTitleStart: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.reviewsTitleHighlight}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsTitleHighlight: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/40 text-xs font-bold"
                  />
                </div>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={draft.pageHeaders.reviewsSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, reviewsSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.reviewsFormTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsFormTitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Form heading"
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.reviewsListTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsListTitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="List heading"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.pageHeaders.reviewsSubmitButton}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsSubmitButton: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Submit review button"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.pageHeaders.reviewsNoCommentsText}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, reviewsNoCommentsText: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="No comments label"
                  />
                </div>
              </div>

              {/* FAQ Page Headers */}
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2">
                <p className="text-xs font-extrabold text-amber-700">FAQs Page Headers &amp; CTA</p>
                <input
                  type="text"
                  maxLength={100}
                  value={draft.pageHeaders.faqKicker}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, faqKicker: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.faqTitleStart}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqTitleStart: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.faqTitleHighlight}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqTitleHighlight: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/40 text-xs font-bold"
                  />
                </div>
                <input
                  type="text"
                  maxLength={400}
                  value={draft.pageHeaders.faqSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      pageHeaders: { ...p.pageHeaders, faqSubtitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.pageHeaders.faqCardKicker}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqCardKicker: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Card kicker"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.pageHeaders.faqCardTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqCardTitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Card title"
                  />
                  <input
                    type="text"
                    maxLength={200}
                    value={draft.pageHeaders.faqCardSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqCardSubtitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Card subtitle"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={draft.pageHeaders.faqCtaTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqCtaTitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Bottom CTA title"
                  />
                  <input
                    type="text"
                    maxLength={300}
                    value={draft.pageHeaders.faqCtaSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        pageHeaders: { ...p.pageHeaders, faqCtaSubtitle: e.target.value },
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Bottom CTA subtitle"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Intro Animation & Merged All-in-One Welcome Pop-Up */}
          <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
                  Intro Animation, Merged Welcome Pop-Up &amp; Share Dialog
                </p>
                <p className="text-[11px] text-indigo-900/80 mt-0.5">
                  Customize every word, timing, and option for the white-screen intro animation and the all-in-one welcome popup.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewFlow('intro-playing')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Preview Intro → Pop-Up</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFlow('popup-only')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-100 border border-indigo-300 text-indigo-950 text-xs font-bold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Pop-Up</span>
                </button>
              </div>
            </div>

            {/* 1. White-Screen Intro Animation Editor */}
            <div className="p-4 rounded-xl bg-white border border-indigo-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-slate-900">
                  1. White-Screen Intro Animation (Before Pop-Up Appears)
                </p>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.popups.introEnabled}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, introEnabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {draft.popups.introEnabled ? 'Enabled on Site Entry' : 'Disabled'}
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Main Brand Words
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.popups.introBrandText}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, introBrandText: e.target.value },
                      }))
                    }
                    placeholder="Bailey's car interior cleaning service"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Symbol
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    value={draft.popups.introBrandSymbol}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, introBrandSymbol: e.target.value },
                      }))
                    }
                    placeholder="®"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Welcome Line Below
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={draft.popups.introSubtitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, introSubtitle: e.target.value },
                      }))
                    }
                    placeholder="Welcome to my website"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Animation Style
                  </label>
                  <select
                    value={draft.popups.introAnimationStyle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: {
                          ...p.popups,
                          introAnimationStyle: e.target.value as 'sheen' | 'rise' | 'zoom',
                        },
                      }))
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="sheen">Sheen Sweep (Blue Shine)</option>
                    <option value="rise">Smooth Rise</option>
                    <option value="zoom">Soft Zoom Reveal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Hold Time (seconds)
                  </label>
                  <input
                    type="number"
                    min={0.8}
                    max={8}
                    step={0.2}
                    value={draft.popups.introDurationSeconds}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateDraft((p) => ({
                        ...p,
                        popups: {
                          ...p.popups,
                          introDurationSeconds: Number.isFinite(val) ? val : 2.6,
                        },
                      }));
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Skip Prompt Text
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.introSkipLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, introSkipLabel: e.target.value },
                      }))
                    }
                    placeholder="Tap anywhere to skip"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* 2. Merged All-in-One Welcome Pop-Up Editor */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Top Header, Scroll Gate & Motion Section */}
              <div className="p-4 rounded-xl bg-white border border-indigo-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900">
                    2. Welcome Pop-Up Header &amp; Motion Choices
                  </p>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.popups.welcomeScrollRequired}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          popups: { ...p.popups, welcomeScrollRequired: e.target.checked },
                        }))
                      }
                      className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600"
                    />
                    <span className="text-[11px] font-bold text-slate-700">
                      Require Scroll to Bottom
                    </span>
                  </label>
                </div>

                <input
                  type="text"
                  maxLength={80}
                  value={draft.popups.welcomeBadge}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, welcomeBadge: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                  placeholder="Top badge label"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={draft.popups.motionTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, motionTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  placeholder="Main Welcome Title"
                />
                <textarea
                  rows={2}
                  maxLength={300}
                  value={draft.popups.motionDesc}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, motionDesc: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  placeholder="Subtitle under Welcome Title"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.popups.welcomeDisplayTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeDisplayTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Display section title"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.popups.welcomeDisplayHint}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeDisplayHint: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Display hint"
                  />
                </div>

                <input
                  type="text"
                  maxLength={60}
                  value={draft.popups.welcomeAnimationsHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, welcomeAnimationsHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  placeholder="Animations sub-heading"
                />

                <input
                  type="text"
                  maxLength={300}
                  value={draft.popups.motionDeviceNote}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, motionDeviceNote: e.target.value },
                    }))
                  }
                  placeholder="Device reduced-motion note"
                  className="w-full px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50/30 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.popups.motionFullTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, motionFullTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Full motion label"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={draft.popups.motionReducedTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, motionReducedTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Calm mode label"
                  />
                  <input
                    type="text"
                    maxLength={250}
                    value={draft.popups.motionFullDesc}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, motionFullDesc: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Full motion description"
                  />
                  <input
                    type="text"
                    maxLength={250}
                    value={draft.popups.motionReducedDesc}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, motionReducedDesc: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Calm mode description"
                  />
                </div>
              </div>

              {/* Sound, Account Tabs & Bottom Buttons */}
              <div className="p-4 rounded-xl bg-white border border-indigo-200 space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900">
                  3. Sound Choices, Account Tabs &amp; Enter Buttons
                </p>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.popups.welcomeMusicHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, welcomeMusicHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  placeholder="Music sub-heading"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.volumeOnTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, volumeOnTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Volume On title"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.volumeOffTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, volumeOffTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Volume Off title"
                  />
                  <input
                    type="text"
                    maxLength={250}
                    value={draft.popups.volumeOnDesc}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, volumeOnDesc: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Volume On description"
                  />
                  <input
                    type="text"
                    maxLength={250}
                    value={draft.popups.volumeOffDesc}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, volumeOffDesc: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Volume Off description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={80}
                    value={draft.popups.welcomeAccountTitle}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeAccountTitle: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Account section title"
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={draft.popups.welcomeAccountHint}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeAccountHint: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Account section hint"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.popups.welcomeTabClientLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeTabClientLabel: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Returning Client tab"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.popups.welcomeTabGuestLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeTabGuestLabel: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Guest tab"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.popups.welcomeTabOwnerLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeTabOwnerLabel: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Owner Bypass tab"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.popups.welcomeTabSavedLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeTabSavedLabel: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Saved Account tab"
                  />
                  <input
                    type="text"
                    maxLength={50}
                    value={draft.popups.welcomeTabSwitchClientLabel}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeTabSwitchClientLabel: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Switch Client tab"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.welcomeReadyPrefix}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeReadyPrefix: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    placeholder="Footer ready label"
                  />
                </div>

                <input
                  type="text"
                  maxLength={100}
                  value={draft.popups.welcomeGuestTitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, welcomeGuestTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  placeholder="Guest info heading"
                />
                <textarea
                  rows={2}
                  maxLength={300}
                  value={draft.popups.welcomeGuestBody}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, welcomeGuestBody: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  placeholder="Guest info message"
                />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.welcomeCtaClient}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeCtaClient: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Client Enter Button"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.welcomeCtaGuest}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeCtaGuest: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Guest Enter Button"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.welcomeCtaOwner}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeCtaOwner: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Owner Enter Button"
                  />
                  <input
                    type="text"
                    maxLength={60}
                    value={draft.popups.welcomeCtaExisting}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        popups: { ...p.popups, welcomeCtaExisting: e.target.value },
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    placeholder="Saved Account Button"
                  />
                </div>
              </div>
            </div>

            {/* 4. Notice Banner inside the Pop-Up + Share Modal + Loading */}
            {techNoticeEditorCard}

            <div className="p-4 rounded-xl bg-white border border-indigo-200 space-y-2">
              <p className="text-xs font-extrabold text-slate-900">
                4. Share Dialog &amp; Page Loading Screen
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={draft.popups.shareModalTitlePrefix}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, shareModalTitlePrefix: e.target.value },
                    }))
                  }
                  placeholder="Share prefix"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                />
                <input
                  type="text"
                  maxLength={40}
                  value={draft.popups.shareCopyButton}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, shareCopyButton: e.target.value },
                    }))
                  }
                  placeholder="Copy Link"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={40}
                  value={draft.popups.shareCopiedButton}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, shareCopiedButton: e.target.value },
                    }))
                  }
                  placeholder="Copied!"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={draft.popups.shareSocialHeading}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, shareSocialHeading: e.target.value },
                    }))
                  }
                  placeholder="Social heading"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={80}
                  value={draft.popups.loadingPageText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, loadingPageText: e.target.value },
                    }))
                  }
                  placeholder="Loading text"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  maxLength={300}
                  value={draft.popups.shareModalSubtitle}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      popups: { ...p.popups, shareModalSubtitle: e.target.value },
                    }))
                  }
                  placeholder="Share dialog subtitle"
                  className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {(previewFlow === 'intro-playing' || previewFlow === 'intro-transitioning') && (
        <IntroSplash
          osPrefersReduced={false}
          overrideIntro={{
            brandText: draft.popups.introBrandText,
            brandSymbol: draft.popups.introBrandSymbol,
            subtitle: draft.popups.introSubtitle,
            skipLabel: draft.popups.introSkipLabel,
            durationSeconds: draft.popups.introDurationSeconds,
            animationStyle: draft.popups.introAnimationStyle,
          }}
          onStartTransition={() => setPreviewFlow('intro-transitioning')}
          onComplete={() => setPreviewFlow('popup-only')}
        />
      )}

      {(previewFlow === 'intro-transitioning' || previewFlow === 'popup-only') && (
        <UnifiedEntryModal
          osPrefersReduced={false}
          motionMode="full"
          musicPlaying={false}
          showTechNotice={draft.popups.techNoticeEnabled}
          onDismissTechNotice={() => {}}
          onChangeMotion={() => {}}
          onChangeVolume={() => {}}
          onComplete={() => setPreviewFlow('none')}
          canDismiss
          onDismiss={() => setPreviewFlow('none')}
          overridePopups={draft.popups}
          isPreview
        />
      )}

      <TechnicalNoticeModal
        isOpen={previewTechNotice}
        isPreview
        overrideNotice={{
          badge: draft.popups.techNoticeBadge,
          title: draft.popups.techNoticeTitle,
          body: draft.popups.techNoticeBody,
          button: draft.popups.techNoticeButton,
        }}
        onDismiss={() => setPreviewTechNotice(false)}
      />
    </section>
  );
}
