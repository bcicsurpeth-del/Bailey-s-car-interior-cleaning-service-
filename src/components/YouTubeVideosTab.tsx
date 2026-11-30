import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Film,
  Hash,
  Play,
  Sparkles,
  Youtube,
} from 'lucide-react';

interface YouTubeVideoAsset {
  id: string;
  formatLabel: string;
  aspectClass: string;
  containerMaxWidthClass: string;
  durationLabel: string;
  resolutionLabel: string;
  fileName: string;
  src: string;
  poster: string;
  youtubeTitle: string;
  youtubeDescription: string;
  tags: string;
  highlights: string[];
}

const YOUTUBE_VIDEOS: YouTubeVideoAsset[] = [
  {
    id: 'before-after-short',
    formatLabel: 'YouTube Short (9:16 Vertical)',
    aspectClass: 'aspect-[9/16]',
    containerMaxWidthClass: 'max-w-[290px]',
    durationLabel: '21s',
    resolutionLabel: '720 × 1280 HD',
    fileName: 'baileys-before-after-short.mp4',
    src: '/videos/baileys-before-after-short.mp4',
    poster: '/videos/baileys-before-after-short-poster.jpg',
    youtubeTitle:
      "Insane Muddy Car Interior Transformation! 😍 | Bailey's car interior cleaning service ® #Shorts",
    youtubeDescription: `Watch muddy footwells, back-seat stains, and dusty vents come back to life in seconds! ✨🚗

I'm Bailey (12) and I run Bailey's car interior cleaning service ® across Urpeth Estate (DH2) during the 6-week school summer holidays.

💷 Packages:
• 120-Minute Basic Light Clean — £10 (2 Hours)
• 180-Minute Full Deep Clean — £15 (3 Hours · includes electric seat & mat stain extractor + soft-brush crevice vacuum!)
🎁 Plus Loyalty Rewards — unlock up to £3.50 OFF per clean as you level up!

📍 Streets Covered:
Leyburn Close, Abbotside Close & Walden Close (off-road driveway required · interior only · max 5-seat cars).

💳 Easy online payment via Monzo.me (Apple Pay, Google Pay & UK cards).

📩 Contact / Questions:
Email: baileysmiths.acc@gmail.com
Telegram: @workphone2026

#CarDetailing #CarCleaning #InteriorDetailing #BeforeAndAfter #Satisfying #YoungEntrepreneur #Urpeth #ChesterLeStreet #Shorts`,
    tags: '#Shorts #CarDetailing #CarInteriorCleaning #BeforeAndAfter #SatisfyingCleaning #DeepClean #YoungEntrepreneur #UrpethGrange #DH2',
    highlights: [
      'Your new logo intro + 6-Week Holiday hook',
      '3 real Before & After transformations with wipe transitions',
      'Purdy & Figg cloth-first dashboard care',
      'Booking CTA (no personal phone number shown)',
    ],
  },
  {
    id: 'full-promo-16x9',
    formatLabel: 'Full YouTube Promo (16:9 Widescreen)',
    aspectClass: 'aspect-video',
    containerMaxWidthClass: 'max-w-full',
    durationLabel: '27s',
    resolutionLabel: '1280 × 720 HD',
    fileName: 'baileys-full-promo-16x9.mp4',
    src: '/videos/baileys-full-promo-16x9.mp4',
    poster: '/videos/baileys-full-promo-16x9-poster.jpg',
    youtubeTitle:
      "Bailey's car interior cleaning service ® | Meet Bailey (Age 12) & Full Before/After Showcase! (£10 & £15)",
    youtubeDescription: `Welcome to the official channel for Bailey's car interior cleaning service ®! 🚗✨

I'm Bailey (Age 12), offering careful, reliable driveway car interior valeting on Urpeth Estate (DH2) during the 6-week school holidays. I walk over to your driveway with my trolley, hoover, long extension lead, and natural Purdy & Figg interior spray!

🧼 What's Included:
1️⃣ 120-Minute Basic Light Clean (£10 / 2 Hours)
Quick upholstery wipe, carpet & mat vacuum, plus dashboard, screen & sunroof wipe-down.

2️⃣ 180-Minute Full Deep Clean (£15 / 3 Hours) — Best Choice!
Includes our electric seat & floor mat stain extractor, pet hair tool, soft-brush crevice hoovering, full dashboard/vent clean, and roof lining!

🎁 Loyalty Rewards:
Earn XP and progress from Tier 1 up to Tier 50 Master — saving up to £3.50 OFF on future cleans!

📍 Coverage & Rules:
• Leyburn Close, Abbotside Close & Walden Close only
• Interior-only cleaning for standard cars (max 5 seats)
• Safe off-road driveway parking required
• Easy payment online via Monzo.me (Apple Pay, Google Pay & UK debit cards)

📩 Get in touch:
Email: baileysmiths.acc@gmail.com
Telegram: @workphone2026`,
    tags: 'car interior cleaning, bailey car cleaning, urpeth estate car valeting, DH2 car clean, before and after car interior, young entrepreneur UK, £10 car clean, £15 deep clean',
    highlights: [
      'Full widescreen 1796055488045 logo opener',
      'Meet Bailey (Age 12) & trolley driveway setup',
      'Side-by-side Front Cabin & Rear Seats Before/After',
      'Clear £10 vs £15 breakdown + Loyalty Tiers & 3-street map rules',
    ],
  },
  {
    id: 'price-comparison-short',
    formatLabel: 'YouTube Short (9:16 Vertical)',
    aspectClass: 'aspect-[9/16]',
    containerMaxWidthClass: 'max-w-[290px]',
    durationLabel: '16s',
    resolutionLabel: '720 × 1280 HD',
    fileName: 'baileys-10-vs-15-short.mp4',
    src: '/videos/baileys-10-vs-15-short.mp4',
    poster: '/videos/baileys-10-vs-15-short-poster.jpg',
    youtubeTitle:
      "£10 Light Clean vs £15 Deep Clean — Which One Should You Book? 🤔✨ #Shorts",
    youtubeDescription: `Not sure whether to book the 2-hour £10 clean or the 3-hour £15 deep clean with Bailey's car interior cleaning service ®? Here's the exact difference! 👇

🔵 £10 Basic Light Clean (120 mins / 2 hours)
Best if your car is already fairly clean and just needs a quick vacuum, seat wipe, and Purdy & Figg dashboard refresh.

🟢 £15 Full Deep Clean (180 mins / 3 hours) — Only £5 more!
Unlocks the electric seat & floor-mat stain extractor, hair removal tool, soft-brush tight crevice hoovering, and deep dashboard/roof care!

🎁 Plus earn Loyalty Rewards up to £3.50 OFF!
📍 Covering Leyburn Close, Abbotside Close & Walden Close (Urpeth Estate, DH2). Max 5-seat cars on an off-road driveway.

📩 Email: baileysmiths.acc@gmail.com | Telegram: @workphone2026

#CarClean #Valeting #CarDetailingUK #BudgetDetailing #Urpeth #Shorts`,
    tags: '#Shorts #CarDetailing #CarValeting #BeforeAndAfter #CleanCar #UKDetailing #ValueComparison',
    highlights: [
      'Fast-paced £10 vs £15 comparison hook',
      'Clearly explains why £15 (3 hours) includes the stain extractor',
      'Highlights up to £3.50 Loyalty Discount + booking CTA',
    ],
  },
];

export function YouTubeVideosTab() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-rose-50 via-white to-amber-50 border-2 border-rose-200 shadow-[0_6px_0_0_rgba(244,63,94,0.12)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-extrabold">
              <Youtube className="w-4 h-4 text-rose-600" />
              <span>YouTube Channel Video Studio</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              3 Ready-to-Upload YouTube Videos
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              Every video below is rendered in Full HD MP4 with royalty-free background music, your real Before &amp; After photos, your updated logo, and your current contact details (no personal phone number shown). Preview them here, hit <strong>Download MP4</strong>, and copy the ready-made Title, Description &amp; Tags straight into YouTube Studio.
            </p>
          </div>
          <div className="shrink-0 p-3.5 rounded-2xl bg-white border border-rose-200 text-xs text-slate-700 space-y-1">
            <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Quick Upload Tips</span>
            </p>
            <p>• Upload the <strong>9:16 Vertical</strong> clips as <strong>YouTube Shorts</strong> (keep <code>#Shorts</code> in the title).</p>
            <p>• Upload the <strong>16:9 Widescreen</strong> video as your main channel trailer / promo.</p>
          </div>
        </div>
      </section>

      {/* Video Cards */}
      <div className="space-y-6">
        {YOUTUBE_VIDEOS.map((video, index) => (
          <article
            key={video.id}
            className="p-5 sm:p-6 rounded-3xl bg-white/95 border-2 border-sky-200 shadow-[0_6px_0_0_rgba(14,165,233,0.10)]"
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left: Interactive Video Player + Download */}
              <div className="lg:w-[340px] shrink-0 flex flex-col items-center">
                <div className="w-full flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-extrabold">
                    <Film className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Video {index + 1} · {video.formatLabel}</span>
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">
                    {video.durationLabel} · {video.resolutionLabel}
                  </span>
                </div>

                <div
                  className={`w-full ${video.containerMaxWidthClass} ${video.aspectClass} rounded-2xl overflow-hidden bg-slate-950 border-2 border-slate-800 shadow-lg`}
                >
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={video.poster}
                    className="w-full h-full object-contain bg-slate-950"
                    src={video.src}
                  >
                    Your browser does not support MP4 playback. Use the Download MP4 button below.
                  </video>
                </div>

                <div className="w-full mt-3 flex flex-wrap gap-2 justify-center">
                  <a
                    href={video.src}
                    download={video.fileName}
                    className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download MP4</span>
                  </a>
                  <a
                    href={video.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Open File</span>
                  </a>
                </div>
              </div>

              {/* Right: YouTube Title, Description & Tags */}
              <div className="flex-1 min-w-0 space-y-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Included in this video
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {video.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-semibold"
                      >
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-800">
                      Ready-to-Paste YouTube Title
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(`${video.id}-title`, video.youtubeTitle)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-400 text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedKey === `${video.id}-title` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Title</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 select-all">
                    {video.youtubeTitle}
                  </p>
                </div>

                {/* Description */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-800">
                      Ready-to-Paste YouTube Description
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(`${video.id}-desc`, video.youtubeDescription)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-400 text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedKey === `${video.id}-desc` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Description</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-[11px] sm:text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto bg-white p-3 rounded-xl border border-slate-200 select-all">
                    {video.youtubeDescription}
                  </pre>
                </div>

                {/* Tags */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-rose-500" />
                      <span>Hashtags &amp; YouTube Studio Tags</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(`${video.id}-tags`, video.tags)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-400 text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedKey === `${video.id}-tags` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Tags</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 font-mono select-all">
                    {video.tags}
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
