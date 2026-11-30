import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  Eye,
  EyeOff,
  LayoutGrid,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  ALL_WIDGET_META,
  type ClientPortalPreferences,
  getPortalFontFamilies,
  type PortalAccentPreset,
  type PortalCanvasPattern,
  type PortalCardElevation,
  type PortalCardRadius,
  type PortalDensity,
  type PortalFontPairing,
  type PortalLayoutColumns,
  type PortalSurfaceMode,
  type PortalTextScale,
  type PortalWidgetId,
  resolveAccentPalette,
} from '../utils/clientPortalTheme';

interface ClientPortalCustomizerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  prefs: ClientPortalPreferences;
  onUpdate: (next: ClientPortalPreferences) => void;
  onReset: () => void;
  isSignedIn: boolean;
}

type StudioTab = 'theme' | 'typography' | 'layout' | 'widgets';

export function ClientPortalCustomizerDrawer({
  isOpen,
  onClose,
  prefs,
  onUpdate,
  onReset,
  isSignedIn,
}: ClientPortalCustomizerDrawerProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('theme');

  if (!isOpen) return null;

  const accent = resolveAccentPalette(prefs);
  const fonts = getPortalFontFamilies(prefs.fontPairing);
  const previewIsDark = prefs.surfaceMode === 'dark';

  const moveWidget = (id: PortalWidgetId, direction: -1 | 1) => {
    const idx = prefs.widgetOrder.indexOf(id);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= prefs.widgetOrder.length) return;
    const nextOrder = [...prefs.widgetOrder];
    const [moved] = nextOrder.splice(idx, 1);
    nextOrder.splice(targetIdx, 0, moved);
    onUpdate({ ...prefs, widgetOrder: nextOrder });
  };

  const toggleWidgetVisibility = (id: PortalWidgetId) => {
    if (id === 'bookings') return;
    const hidden = prefs.hiddenWidgets.includes(id);
    onUpdate({
      ...prefs,
      hiddenWidgets: hidden
        ? prefs.hiddenWidgets.filter((item) => item !== id)
        : [...prefs.hiddenWidgets, id],
    });
  };

  const previewRadiusClass =
    prefs.cardRadius === 'sharp'
      ? 'rounded-lg'
      : prefs.cardRadius === 'balanced'
      ? 'rounded-xl'
      : 'rounded-2xl';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Customise Client Log In Look & Layout"
    >
      <div className="flex-1 cursor-pointer" onClick={onClose} aria-hidden="true" />

      <aside className="relative w-full max-w-[430px] h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 shrink-0 text-blue-600" />
              <span className="truncate">Customise Client Log In</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Saved automatically in your browser only
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
              title="Restore Bailey's default look"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customiser"
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Built-In Live Mini Preview Card */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 shrink-0 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>Live Preview</span>
            <span>
              {fonts.label} · {prefs.layoutColumns === 'bento' ? '2-Col Grid' : 'Single Column'}
            </span>
          </div>

          <div
            className={`${previewRadiusClass} p-3.5 border transition-all ${
              previewIsDark
                ? 'bg-slate-900 text-slate-100 border-slate-700'
                : prefs.surfaceMode === 'frosted'
                ? 'bg-white/85 text-slate-900 border-sky-200'
                : 'bg-white text-slate-900 border-slate-200'
            }`}
            style={{
              fontFamily: fonts.bodyFont,
              boxShadow:
                prefs.cardElevation === 'flat'
                  ? 'none'
                  : prefs.cardElevation === 'soft'
                  ? '0 4px 12px rgba(15, 23, 42, 0.08)'
                  : `0 5px 0 0 ${accent.softBorder}`,
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[11px] font-bold"
                style={{ color: previewIsDark ? '#e2e8f0' : accent.hex }}
              >
                Next Clean · Confirmed
              </span>
              <span className="text-[11px] font-mono tabular-nums opacity-75">£15 Online</span>
            </div>
            <p
              className="mt-1 font-extrabold text-sm flex items-center gap-1.5"
              style={{ fontFamily: fonts.displayFont }}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: accent.hex }} />
              <span>Sat 18 Jul at 10:00</span>
            </p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] opacity-75">12 Abbotside Close</span>
              <span
                className="px-2.5 py-1 rounded-md text-[11px] font-bold"
                style={{
                  backgroundColor: accent.hex,
                  color: accent.contrastText,
                }}
              >
                Manage Booking
              </span>
            </div>
          </div>
        </div>

        {/* Studio Navigation Tabs */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 grid grid-cols-4 gap-1.5 shrink-0 bg-white dark:bg-slate-900">
          {(
            [
              { id: 'theme', label: 'Theme', Icon: Palette },
              { id: 'typography', label: 'Fonts & BG', Icon: Type },
              { id: 'layout', label: 'Layout', Icon: LayoutGrid },
              { id: 'widgets', label: 'Widgets', Icon: Sparkles },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                  active
                    ? 'text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
                style={
                  active
                    ? { backgroundColor: accent.hex, color: accent.contrastText }
                    : undefined
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Controls Scroll Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-slate-800 dark:text-slate-100">
          {activeTab === 'theme' && (
            <>
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Portal Surface Mode
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'site', label: 'Site Default', desc: 'Matches site mode' },
                      { id: 'light', label: 'Crisp Light', desc: 'Clean bright white' },
                      { id: 'dark', label: 'Midnight Dark', desc: 'Low-glare dark slate' },
                      { id: 'frosted', label: 'Soft Frosted', desc: 'Translucent sky tint' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, surfaceMode: opt.id as PortalSurfaceMode })
                      }
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        prefs.surfaceMode === opt.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <p className="text-xs font-extrabold">{opt.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Accent Colour Palette
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(ACCENT_PRESETS) as Exclude<PortalAccentPreset, 'custom'>[]).map(
                    (presetId) => {
                      const preset = ACCENT_PRESETS[presetId];
                      const isSelected = prefs.accentPreset === presetId;
                      return (
                        <button
                          key={presetId}
                          type="button"
                          onClick={() =>
                            onUpdate({
                              ...prefs,
                              accentPreset: presetId,
                              customAccentHex: preset.hex,
                            })
                          }
                          className={`px-3 py-2.5 rounded-xl border flex items-center gap-2.5 text-xs font-bold cursor-pointer transition-all ${
                            isSelected
                              ? 'border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-white ${preset.swatchClass}`}
                          >
                            {isSelected && <Check className="w-3 h-3" />}
                          </span>
                          <span className="truncate">{preset.label}</span>
                        </button>
                      );
                    },
                  )}
                </div>

                {/* Custom Hex Color Picker */}
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">Custom Accent Colour</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono uppercase">
                      {accent.hex}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="color"
                      aria-label="Pick custom accent colour"
                      value={accent.hex}
                      onChange={(e) =>
                        onUpdate({
                          ...prefs,
                          accentPreset: 'custom',
                          customAccentHex: e.target.value,
                        })
                      }
                      className="w-10 h-9 rounded-lg border border-slate-300 cursor-pointer bg-transparent"
                    />
                  </label>
                </div>
              </div>
            </>
          )}

          {activeTab === 'typography' && (
            <>
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Font Style Pairing
                </p>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'default', title: 'Bailey Default (Outfit + Plus Jakarta)', sample: 'Friendly & geometric' },
                      { id: 'dm-sans', title: 'DM Sans Clean', sample: 'Crisp minimalist modern' },
                      { id: 'manrope', title: 'Manrope Precision', sample: 'Sharp dashboard legibility' },
                      { id: 'editorial', title: 'Playfair Editorial', sample: 'Classic serif headings' },
                    ] as const
                  ).map((fontOpt) => {
                    const f = getPortalFontFamilies(fontOpt.id as PortalFontPairing);
                    return (
                      <button
                        key={fontOpt.id}
                        type="button"
                        onClick={() =>
                          onUpdate({ ...prefs, fontPairing: fontOpt.id as PortalFontPairing })
                        }
                        className={`w-full p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          prefs.fontPairing === fontOpt.id
                            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 ring-1 ring-blue-500'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <p className="text-sm font-bold" style={{ fontFamily: f.displayFont }}>
                          {fontOpt.title}
                        </p>
                        <p
                          className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5"
                          style={{ fontFamily: f.bodyFont }}
                        >
                          {fontOpt.sample}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">Text Size</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'compact', label: 'Compact' },
                      { id: 'standard', label: 'Standard' },
                      { id: 'large', label: 'Large Easy-Read' },
                    ] as const
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, textScale: sz.id as PortalTextScale })
                      }
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        prefs.textScale === sz.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Background Backdrop Pattern
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'solid', label: 'Clean Solid' },
                      { id: 'mesh', label: 'Soft Glow Mesh' },
                      { id: 'grid', label: 'Subtle Grid' },
                      { id: 'dots', label: 'Micro Dots' },
                    ] as const
                  ).map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, canvasPattern: pat.id as PortalCanvasPattern })
                      }
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                        prefs.canvasPattern === pat.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'layout' && (
            <>
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Page Column Layout
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'bento', label: '2-Column Bento', desc: 'Side-by-side widgets' },
                      { id: 'single', label: 'Single Column', desc: 'Focused vertical stack' },
                    ] as const
                  ).map((col) => (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, layoutColumns: col.id as PortalLayoutColumns })
                      }
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        prefs.layoutColumns === col.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 ring-1 ring-blue-500'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <p className="text-xs font-extrabold">{col.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {col.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Card Corners
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'sharp', label: 'Sharp' },
                      { id: 'balanced', label: 'Balanced' },
                      { id: 'rounded', label: 'Soft Pill' },
                    ] as const
                  ).map((rad) => (
                    <button
                      key={rad.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, cardRadius: rad.id as PortalCardRadius })
                      }
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        prefs.cardRadius === rad.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {rad.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Card Border &amp; Depth
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'flat', label: 'Clean Flat' },
                      { id: 'soft', label: 'Soft Shadow' },
                      { id: 'chunky', label: 'Bold Border' },
                    ] as const
                  ).map((elev) => (
                    <button
                      key={elev.id}
                      type="button"
                      onClick={() =>
                        onUpdate({ ...prefs, cardElevation: elev.id as PortalCardElevation })
                      }
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        prefs.cardElevation === elev.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {elev.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Spacing Density
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'compact', label: 'Compact (More on screen)' },
                      { id: 'relaxed', label: 'Relaxed (Roomy padding)' },
                    ] as const
                  ).map((den) => (
                    <button
                      key={den.id}
                      type="button"
                      onClick={() => onUpdate({ ...prefs, density: den.id as PortalDensity })}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                        prefs.density === den.id
                          ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {den.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'widgets' && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Dashboard Section Order &amp; Visibility
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isSignedIn
                    ? 'Move widgets up or down and hide extras you don’t need. Your Bookings always stay visible.'
                    : 'Sign in with your booking email and phone to see your personalised widget arrangement below.'}
                </p>
              </div>

              <div className="space-y-2">
                {prefs.widgetOrder.map((id, idx) => {
                  const meta = ALL_WIDGET_META.find((m) => m.id === id);
                  if (!meta) return null;
                  const isHidden = prefs.hiddenWidgets.includes(id);
                  return (
                    <div
                      key={id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                        isHidden
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 opacity-65'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{meta.label}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                          {meta.required ? 'Always shown' : meta.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveWidget(id, -1)}
                          aria-label={`Move ${meta.label} up`}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === prefs.widgetOrder.length - 1}
                          onClick={() => moveWidget(id, 1)}
                          aria-label={`Move ${meta.label} down`}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-600 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        {!meta.required && (
                          <button
                            type="button"
                            onClick={() => toggleWidgetVisibility(id)}
                            aria-label={
                              isHidden ? `Show ${meta.label}` : `Hide ${meta.label}`
                            }
                            className={`p-1.5 rounded-lg border cursor-pointer ${
                              isHidden
                                ? 'border-slate-300 bg-slate-100 text-slate-600'
                                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {isHidden ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Default Look</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: accent.hex, color: accent.contrastText }}
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
