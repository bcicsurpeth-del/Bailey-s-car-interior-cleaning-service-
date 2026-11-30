import { Plus, Trash2, Trophy } from 'lucide-react';
import type { SiteContent } from '../../utils/siteContent';

interface EditorSectionProps {
  draft: SiteContent;
  updateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
}

export function WhyChooseMeEditorSection({ draft, updateDraft }: EditorSectionProps) {
  const wcm = draft.whyChooseMe;

  const updateWcm = <K extends keyof SiteContent['whyChooseMe']>(
    key: K,
    value: SiteContent['whyChooseMe'][K],
  ) => {
    updateDraft((p) => ({
      ...p,
      whyChooseMe: {
        ...p.whyChooseMe,
        [key]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header, Headline & Hero Buttons */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-sky-50/70 border border-emerald-200 space-y-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-950 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-emerald-600" />
          <span>Why Choose Me Page Header &amp; Hero Buttons</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Top Kicker</label>
            <input
              type="text"
              maxLength={120}
              value={wcm.kicker}
              onChange={(e) => updateWcm('kicker', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Title Start</label>
            <input
              type="text"
              maxLength={100}
              value={wcm.titleStart}
              onChange={(e) => updateWcm('titleStart', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-blue-700">Title Highlight</label>
            <input
              type="text"
              maxLength={100}
              value={wcm.titleHighlight}
              onChange={(e) => updateWcm('titleHighlight', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50/40 text-xs font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-700">Page Subtitle / Intro</label>
          <textarea
            rows={3}
            maxLength={650}
            value={wcm.subtitle}
            onChange={(e) => updateWcm('subtitle', e.target.value)}
            className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Primary CTA Button</label>
            <input
              type="text"
              maxLength={60}
              value={wcm.primaryCta}
              onChange={(e) => updateWcm('primaryCta', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Secondary CTA Button</label>
            <input
              type="text"
              maxLength={60}
              value={wcm.secondaryCta}
              onChange={(e) => updateWcm('secondaryCta', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            />
          </div>
        </div>
      </div>

      {/* 2. Key Stat Cards */}
      <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
            Top Proof Stat Cards ({wcm.stats.length}/6)
          </p>
          {wcm.stats.length < 6 && (
            <button
              type="button"
              onClick={() =>
                updateWcm('stats', [...wcm.stats, { value: '£0', label: 'No hidden fees' }])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <span>Add Stat</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {wcm.stats.map((st, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white border border-sky-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500">Stat #{idx + 1}</span>
                {wcm.stats.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateWcm(
                        'stats',
                        wcm.stats.filter((_, i) => i !== idx),
                      )
                    }
                    className="text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                maxLength={50}
                value={st.value}
                onChange={(e) => {
                  const next = [...wcm.stats];
                  next[idx] = { ...next[idx], value: e.target.value };
                  updateWcm('stats', next);
                }}
                placeholder="Value (e.g. £10 / £15)"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
              />
              <input
                type="text"
                maxLength={100}
                value={st.label}
                onChange={(e) => {
                  const next = [...wcm.stats];
                  next[idx] = { ...next[idx], label: e.target.value };
                  updateWcm('stats', next);
                }}
                placeholder="Label"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 3. Competitor Switcher Section & Competitors List */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
            Local Competitors Comparison Switcher ({wcm.competitors.length}/10)
          </p>
          {wcm.competitors.length < 10 && (
            <button
              type="button"
              onClick={() =>
                updateWcm('competitors', [
                  ...wcm.competitors,
                  {
                    id: `comp-${Date.now()}`,
                    name: 'New Local Business',
                    whatTheyAre: 'Local car wash or valeter',
                    locationArea: 'Nearby town',
                    typicalPriceLabel: '£25–£60',
                    minComparePrice: 25,
                    maxComparePrice: 60,
                    bestSuitedFor: 'Quick exterior washes.',
                    whyOverkillOrFrustrating: ['Higher cost or shorter rush clean inside.'],
                    myWinHeadline: 'Save money right on your driveway',
                    whyImBetter: ['120–180 minutes dedicated to your car interior for £10 or £15.'],
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Competitor</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-white border border-slate-200">
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Switcher Kicker</label>
            <input
              type="text"
              maxLength={100}
              value={wcm.switcherKicker}
              onChange={(e) => updateWcm('switcherKicker', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Switcher Title</label>
            <input
              type="text"
              maxLength={140}
              value={wcm.switcherTitle}
              onChange={(e) => updateWcm('switcherTitle', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">Switcher Subtitle</label>
            <input
              type="text"
              maxLength={300}
              value={wcm.switcherSubtitle}
              onChange={(e) => updateWcm('switcherSubtitle', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">
              &ldquo;Best suited for:&rdquo; Label
            </label>
            <input
              type="text"
              maxLength={60}
              value={wcm.bestSuitedForLabel}
              onChange={(e) => updateWcm('bestSuitedForLabel', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">
              Comparison Box Prefix
            </label>
            <input
              type="text"
              maxLength={60}
              value={wcm.baileyColPrefix}
              onChange={(e) => updateWcm('baileyColPrefix', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700">
              Book Button Prefix
            </label>
            <input
              type="text"
              maxLength={40}
              value={wcm.bookButtonPrefix}
              onChange={(e) => updateWcm('bookButtonPrefix', e.target.value)}
              className="mt-1 w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
          </div>
        </div>

        <div className="space-y-4">
          {wcm.competitors.map((comp, idx) => (
            <div
              key={comp.id || idx}
              className="p-4 rounded-2xl bg-white border-2 border-slate-200 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-mono text-xs font-extrabold text-emerald-700">
                  Competitor #{idx + 1}: {comp.name}
                </span>
                {wcm.competitors.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateWcm(
                        'competitors',
                        wcm.competitors.filter((_, i) => i !== idx),
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">Business Name</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={comp.name}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], name: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">Business Type</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={comp.whatTheyAre}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], whatTheyAre: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">Location Area</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={comp.locationArea}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], locationArea: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600">
                    Typical Price Label
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={comp.typicalPriceLabel}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], typicalPriceLabel: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">
                    Min Price (£)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    value={comp.minComparePrice}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = {
                        ...next[idx],
                        minComparePrice: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                      };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">
                    Max Price (£)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    value={comp.maxComparePrice}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = {
                        ...next[idx],
                        maxComparePrice: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                      };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600">
                    Best Suited For
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={comp.bestSuitedFor}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], bestSuitedFor: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-emerald-700">
                    Bailey Win Headline
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={comp.myWinHeadline}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = { ...next[idx], myWinHeadline: e.target.value };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50/40 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-rose-700">
                    Why They Are Overkill / Frustrating (1 bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={comp.whyOverkillOrFrustrating.join('\n')}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = {
                        ...next[idx],
                        whyOverkillOrFrustrating: e.target.value
                          .split('\n')
                          .filter((x) => x.trim().length > 0)
                          .slice(0, 8),
                      };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50/20 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-emerald-700">
                    Why Bailey Is Better (1 bullet per line)
                  </label>
                  <textarea
                    rows={3}
                    value={comp.whyImBetter.join('\n')}
                    onChange={(e) => {
                      const next = [...wcm.competitors];
                      next[idx] = {
                        ...next[idx],
                        whyImBetter: e.target.value
                          .split('\n')
                          .filter((x) => x.trim().length > 0)
                          .slice(0, 8),
                      };
                      updateWcm('competitors', next);
                    }}
                    className="mt-0.5 w-full px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/20 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Side-by-Side 7-Column Matrix */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
            All-5 Side-by-Side Comparison Matrix ({wcm.matrixRows.length}/15)
          </p>
          {wcm.matrixRows.length < 15 && (
            <button
              type="button"
              onClick={() =>
                updateWcm('matrixRows', [
                  ...wcm.matrixRows,
                  {
                    metric: 'New Comparison Metric',
                    bailey: 'Included free',
                    concept: 'Extra cost',
                    dmValets: 'Van package',
                    justCarCare: 'Studio fee',
                    stanley: 'Not offered',
                    pelton: 'Not offered',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Matrix Row</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 p-3 rounded-xl bg-white border border-slate-200">
          <input
            type="text"
            maxLength={140}
            value={wcm.matrixTitle}
            onChange={(e) => updateWcm('matrixTitle', e.target.value)}
            placeholder="Matrix title"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
          />
          <input
            type="text"
            maxLength={300}
            value={wcm.matrixSubtitle}
            onChange={(e) => updateWcm('matrixSubtitle', e.target.value)}
            placeholder="Matrix subtitle"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={60}
            value={wcm.matrixColFeature}
            onChange={(e) => updateWcm('matrixColFeature', e.target.value)}
            placeholder="Feature column label"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={60}
            value={wcm.matrixColBailey}
            onChange={(e) => updateWcm('matrixColBailey', e.target.value)}
            placeholder="Bailey column label"
            className="px-2.5 py-1.5 rounded-lg border border-emerald-300 text-xs font-bold"
          />
        </div>

        <div className="space-y-2.5">
          {wcm.matrixRows.map((row, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-600">Row #{idx + 1}</span>
                {wcm.matrixRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateWcm(
                        'matrixRows',
                        wcm.matrixRows.filter((_, i) => i !== idx),
                      )
                    }
                    className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {(
                  [
                    ['metric', 'Metric'],
                    ['bailey', 'Bailey'],
                    ['concept', 'Concept'],
                    ['dmValets', 'DMValets'],
                    ['justCarCare', 'Just Car Care'],
                    ['stanley', 'Stanley'],
                    ['pelton', 'Pelton'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-[10px] font-bold text-slate-500">{label}</label>
                    <input
                      type="text"
                      maxLength={field === 'metric' ? 80 : 100}
                      value={row[field]}
                      onChange={(e) => {
                        const next = [...wcm.matrixRows];
                        next[idx] = { ...next[idx], [field]: e.target.value };
                        updateWcm('matrixRows', next);
                      }}
                      className="mt-0.5 w-full px-2 py-1 rounded border border-slate-300 text-[11px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. 3-Hour Timeline Steps */}
      <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-blue-950">
            3-Hour Step-by-Step Timeline ({wcm.timelineSteps.length}/10)
          </p>
          {wcm.timelineSteps.length < 10 && (
            <button
              type="button"
              onClick={() =>
                updateWcm('timelineSteps', [
                  ...wcm.timelineSteps,
                  {
                    step: String(wcm.timelineSteps.length + 1).padStart(2, '0'),
                    timeRange: 'Next mins',
                    title: 'New cleaning stage',
                    myAction: 'What Bailey does during this stage.',
                    elsewhere: 'What hurried bays skip.',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stage</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-3 rounded-xl bg-white border border-sky-200">
          <input
            type="text"
            maxLength={120}
            value={wcm.timelineKicker}
            onChange={(e) => updateWcm('timelineKicker', e.target.value)}
            placeholder="Timeline kicker"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={140}
            value={wcm.timelineTitle}
            onChange={(e) => updateWcm('timelineTitle', e.target.value)}
            placeholder="Timeline title"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
          />
          <input
            type="text"
            maxLength={300}
            value={wcm.timelineSubtitle}
            onChange={(e) => updateWcm('timelineSubtitle', e.target.value)}
            placeholder="Timeline subtitle"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={60}
            value={wcm.timelineBaileyLabel}
            onChange={(e) => updateWcm('timelineBaileyLabel', e.target.value)}
            placeholder="Bailey label"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={60}
            value={wcm.timelineRushLabel}
            onChange={(e) => updateWcm('timelineRushLabel', e.target.value)}
            placeholder="Rushed bays label"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
        </div>

        <div className="space-y-2.5">
          {wcm.timelineSteps.map((st, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white border border-sky-200 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    maxLength={10}
                    value={st.step}
                    onChange={(e) => {
                      const next = [...wcm.timelineSteps];
                      next[idx] = { ...next[idx], step: e.target.value };
                      updateWcm('timelineSteps', next);
                    }}
                    className="w-14 px-2 py-1 rounded border border-slate-300 text-xs font-mono font-bold"
                  />
                  <input
                    type="text"
                    maxLength={40}
                    value={st.timeRange}
                    onChange={(e) => {
                      const next = [...wcm.timelineSteps];
                      next[idx] = { ...next[idx], timeRange: e.target.value };
                      updateWcm('timelineSteps', next);
                    }}
                    className="w-32 px-2 py-1 rounded border border-slate-300 text-xs font-mono"
                  />
                  <input
                    type="text"
                    maxLength={140}
                    value={st.title}
                    onChange={(e) => {
                      const next = [...wcm.timelineSteps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      updateWcm('timelineSteps', next);
                    }}
                    className="flex-1 px-2.5 py-1 rounded border border-slate-300 text-xs font-bold"
                  />
                </div>
                {wcm.timelineSteps.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateWcm(
                        'timelineSteps',
                        wcm.timelineSteps.filter((_, i) => i !== idx),
                      )
                    }
                    className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <textarea
                  rows={2}
                  maxLength={500}
                  value={st.myAction}
                  onChange={(e) => {
                    const next = [...wcm.timelineSteps];
                    next[idx] = { ...next[idx], myAction: e.target.value };
                    updateWcm('timelineSteps', next);
                  }}
                  placeholder="What Bailey does"
                  className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-xs"
                />
                <textarea
                  rows={2}
                  maxLength={300}
                  value={st.elsewhere}
                  onChange={(e) => {
                    const next = [...wcm.timelineSteps];
                    next[idx] = { ...next[idx], elsewhere: e.target.value };
                    updateWcm('timelineSteps', next);
                  }}
                  placeholder="What happens in a rush"
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Driveway Care Guarantees */}
      <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
            Common-Sense Driveway Care Promises ({wcm.guarantees.length}/8)
          </p>
          {wcm.guarantees.length < 8 && (
            <button
              type="button"
              onClick={() =>
                updateWcm('guarantees', [
                  ...wcm.guarantees,
                  {
                    title: 'New Care Promise',
                    summary: 'Short one-line highlight',
                    details: 'Explain why this keeps the client car safe and clean.',
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Promise</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-white border border-amber-200">
          <input
            type="text"
            maxLength={100}
            value={wcm.guaranteesKicker}
            onChange={(e) => updateWcm('guaranteesKicker', e.target.value)}
            placeholder="Guarantees kicker"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="text"
            maxLength={140}
            value={wcm.guaranteesTitle}
            onChange={(e) => updateWcm('guaranteesTitle', e.target.value)}
            placeholder="Guarantees title"
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {wcm.guarantees.map((g, idx) => (
            <div key={idx} className="p-3 rounded-xl bg-white border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-600">Promise #{idx + 1}</span>
                {wcm.guarantees.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateWcm(
                        'guarantees',
                        wcm.guarantees.filter((_, i) => i !== idx),
                      )
                    }
                    className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                maxLength={120}
                value={g.title}
                onChange={(e) => {
                  const next = [...wcm.guarantees];
                  next[idx] = { ...next[idx], title: e.target.value };
                  updateWcm('guarantees', next);
                }}
                placeholder="Promise title"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
              />
              <input
                type="text"
                maxLength={160}
                value={g.summary}
                onChange={(e) => {
                  const next = [...wcm.guarantees];
                  next[idx] = { ...next[idx], summary: e.target.value };
                  updateWcm('guarantees', next);
                }}
                placeholder="Summary badge"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
              <textarea
                rows={2}
                maxLength={450}
                value={g.details}
                onChange={(e) => {
                  const next = [...wcm.guarantees];
                  next[idx] = { ...next[idx], details: e.target.value };
                  updateWcm('guarantees', next);
                }}
                placeholder="Full explanation"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
