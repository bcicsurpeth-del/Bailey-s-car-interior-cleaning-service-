import type { CSSProperties } from 'react';

export type PortalSurfaceMode = 'site' | 'light' | 'dark' | 'frosted';
export type PortalAccentPreset = 'sky' | 'emerald' | 'indigo' | 'amber' | 'slate' | 'custom';
export type PortalCanvasPattern = 'solid' | 'mesh' | 'grid' | 'dots';
export type PortalFontPairing = 'default' | 'dm-sans' | 'manrope' | 'editorial';
export type PortalTextScale = 'compact' | 'standard' | 'large';
export type PortalCardRadius = 'sharp' | 'balanced' | 'rounded';
export type PortalCardElevation = 'flat' | 'soft' | 'chunky';
export type PortalLayoutColumns = 'single' | 'bento';
export type PortalDensity = 'compact' | 'relaxed';
export type PortalWidgetId =
  | 'summary'
  | 'bookings'
  | 'leaderboard'
  | 'checklist'
  | 'weather'
  | 'shortcuts';

export interface ClientPortalPreferences {
  surfaceMode: PortalSurfaceMode;
  accentPreset: PortalAccentPreset;
  customAccentHex: string;
  canvasPattern: PortalCanvasPattern;
  fontPairing: PortalFontPairing;
  textScale: PortalTextScale;
  cardRadius: PortalCardRadius;
  cardElevation: PortalCardElevation;
  layoutColumns: PortalLayoutColumns;
  density: PortalDensity;
  widgetOrder: PortalWidgetId[];
  hiddenWidgets: PortalWidgetId[];
}

export const ALL_WIDGET_META: readonly {
  id: PortalWidgetId;
  label: string;
  description: string;
  required?: boolean;
}[] = [
  {
    id: 'summary',
    label: 'Account Summary & Countdown',
    description: 'Signed-in contact details, countdown to next clean & review shortcuts.',
  },
  {
    id: 'bookings',
    label: 'Your Bookings & Online Pay',
    description: 'Active and past appointments, in-app checkout, car/notes editor & cancel controls.',
    required: true,
  },
  {
    id: 'checklist',
    label: 'Pre-Clean Prep Checklist',
    description: 'Interactive 6-step tick-off checklist for driveway day.',
  },
  {
    id: 'weather',
    label: 'Urpeth Driveway Weather',
    description: 'Live clean-day weather outlook for Urpeth Grange.',
  },
  {
    id: 'shortcuts',
    label: 'Quick Client Shortcuts & Contact',
    description: 'One-tap links for reviews, pricing comparison & messaging Bailey.',
  },
  {
    id: 'leaderboard',
    label: 'Top Loyal Clients Leaderboard',
    description: 'Live top-ranked customers climbing Bailey’s 50-tier loyalty ladder.',
  },
];

export const DEFAULT_CLIENT_PORTAL_PREFS: ClientPortalPreferences = {
  surfaceMode: 'site',
  accentPreset: 'sky',
  customAccentHex: '#2563eb',
  canvasPattern: 'mesh',
  fontPairing: 'default',
  textScale: 'standard',
  cardRadius: 'rounded',
  cardElevation: 'chunky',
  layoutColumns: 'bento',
  density: 'relaxed',
  widgetOrder: ['summary', 'bookings', 'leaderboard', 'checklist', 'weather', 'shortcuts'],
  hiddenWidgets: [],
};

const STORAGE_KEY = 'bailey_client_portal_customizer_v1';

export const ACCENT_PRESETS: Record<
  Exclude<PortalAccentPreset, 'custom'>,
  { label: string; hex: string; softBg: string; softBorder: string; swatchClass: string }
> = {
  sky: {
    label: 'Sky Blue',
    hex: '#2563eb',
    softBg: 'rgba(37, 99, 235, 0.10)',
    softBorder: 'rgba(56, 189, 248, 0.55)',
    swatchClass: 'bg-blue-600',
  },
  emerald: {
    label: 'Emerald Mint',
    hex: '#059669',
    softBg: 'rgba(5, 150, 105, 0.10)',
    softBorder: 'rgba(52, 211, 153, 0.55)',
    swatchClass: 'bg-emerald-600',
  },
  indigo: {
    label: 'Indigo Violet',
    hex: '#4f46e5',
    softBg: 'rgba(79, 70, 229, 0.10)',
    softBorder: 'rgba(129, 140, 248, 0.55)',
    swatchClass: 'bg-indigo-600',
  },
  amber: {
    label: 'Warm Amber',
    hex: '#d97706',
    softBg: 'rgba(217, 119, 6, 0.12)',
    softBorder: 'rgba(251, 191, 36, 0.65)',
    swatchClass: 'bg-amber-600',
  },
  slate: {
    label: 'Slate Mono',
    hex: '#0f172a',
    softBg: 'rgba(15, 23, 42, 0.08)',
    softBorder: 'rgba(100, 116, 139, 0.50)',
    swatchClass: 'bg-slate-900',
  },
};

export function sanitizeHexColor(raw: string | undefined, fallback = '#2563eb'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed.split('');
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function getContrastTextColor(hex: string): '#ffffff' | '#0f172a' {
  const clean = sanitizeHexColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#0f172a' : '#ffffff';
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = sanitizeHexColor(hex).slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveAccentPalette(prefs: ClientPortalPreferences): {
  hex: string;
  contrastText: '#ffffff' | '#0f172a';
  softBg: string;
  softBorder: string;
} {
  const hex =
    prefs.accentPreset === 'custom'
      ? sanitizeHexColor(prefs.customAccentHex)
      : ACCENT_PRESETS[prefs.accentPreset].hex;
  return {
    hex,
    contrastText: getContrastTextColor(hex),
    softBg: hexToRgba(hex, prefs.surfaceMode === 'dark' ? 0.2 : 0.1),
    softBorder: hexToRgba(hex, prefs.surfaceMode === 'dark' ? 0.48 : 0.42),
  };
}

export function normalizeClientPortalPrefs(raw: unknown): ClientPortalPreferences {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const d = DEFAULT_CLIENT_PORTAL_PREFS;

  const surfaceMode: PortalSurfaceMode =
    obj.surfaceMode === 'light' ||
    obj.surfaceMode === 'dark' ||
    obj.surfaceMode === 'frosted' ||
    obj.surfaceMode === 'site'
      ? obj.surfaceMode
      : d.surfaceMode;

  const accentPreset: PortalAccentPreset =
    obj.accentPreset === 'sky' ||
    obj.accentPreset === 'emerald' ||
    obj.accentPreset === 'indigo' ||
    obj.accentPreset === 'amber' ||
    obj.accentPreset === 'slate' ||
    obj.accentPreset === 'custom'
      ? obj.accentPreset
      : d.accentPreset;

  const canvasPattern: PortalCanvasPattern =
    obj.canvasPattern === 'solid' ||
    obj.canvasPattern === 'mesh' ||
    obj.canvasPattern === 'grid' ||
    obj.canvasPattern === 'dots'
      ? obj.canvasPattern
      : d.canvasPattern;

  const fontPairing: PortalFontPairing =
    obj.fontPairing === 'default' ||
    obj.fontPairing === 'dm-sans' ||
    obj.fontPairing === 'manrope' ||
    obj.fontPairing === 'editorial'
      ? obj.fontPairing
      : d.fontPairing;

  const textScale: PortalTextScale =
    obj.textScale === 'compact' || obj.textScale === 'standard' || obj.textScale === 'large'
      ? obj.textScale
      : d.textScale;

  const cardRadius: PortalCardRadius =
    obj.cardRadius === 'sharp' || obj.cardRadius === 'balanced' || obj.cardRadius === 'rounded'
      ? obj.cardRadius
      : d.cardRadius;

  const cardElevation: PortalCardElevation =
    obj.cardElevation === 'flat' || obj.cardElevation === 'soft' || obj.cardElevation === 'chunky'
      ? obj.cardElevation
      : d.cardElevation;

  const layoutColumns: PortalLayoutColumns =
    obj.layoutColumns === 'single' || obj.layoutColumns === 'bento'
      ? obj.layoutColumns
      : d.layoutColumns;

  const density: PortalDensity =
    obj.density === 'compact' || obj.density === 'relaxed' ? obj.density : d.density;

  const validIds: PortalWidgetId[] = [
    'summary',
    'bookings',
    'leaderboard',
    'checklist',
    'weather',
    'shortcuts',
  ];
  const rawOrder = Array.isArray(obj.widgetOrder) ? obj.widgetOrder : [];
  const filteredOrder = rawOrder.filter((id): id is PortalWidgetId =>
    validIds.includes(id as PortalWidgetId),
  );
  const widgetOrder: PortalWidgetId[] = Array.from(new Set([...filteredOrder, ...validIds]));

  const rawHidden = Array.isArray(obj.hiddenWidgets) ? obj.hiddenWidgets : [];
  const hiddenWidgets = Array.from(
    new Set(
      rawHidden.filter(
        (id): id is PortalWidgetId =>
          id !== 'bookings' && validIds.includes(id as PortalWidgetId),
      ),
    ),
  );

  return {
    surfaceMode,
    accentPreset,
    customAccentHex: sanitizeHexColor(
      typeof obj.customAccentHex === 'string' ? obj.customAccentHex : d.customAccentHex,
    ),
    canvasPattern,
    fontPairing,
    textScale,
    cardRadius,
    cardElevation,
    layoutColumns,
    density,
    widgetOrder,
    hiddenWidgets,
  };
}

export function loadClientPortalPrefs(): ClientPortalPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CLIENT_PORTAL_PREFS;
    return normalizeClientPortalPrefs(JSON.parse(raw));
  } catch {
    return DEFAULT_CLIENT_PORTAL_PREFS;
  }
}

export function saveClientPortalPrefs(prefs: ClientPortalPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function resetClientPortalPrefs(): ClientPortalPreferences {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_CLIENT_PORTAL_PREFS;
}

export function getPortalFontFamilies(pairing: PortalFontPairing): {
  label: string;
  bodyFont: string;
  displayFont: string;
} {
  switch (pairing) {
    case 'dm-sans':
      return {
        label: 'DM Sans Clean',
        bodyFont: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
        displayFont: '"DM Sans", ui-sans-serif, system-ui, sans-serif',
      };
    case 'manrope':
      return {
        label: 'Manrope Geometric',
        bodyFont: '"Manrope", ui-sans-serif, system-ui, sans-serif',
        displayFont: '"Manrope", ui-sans-serif, system-ui, sans-serif',
      };
    case 'editorial':
      return {
        label: 'Playfair Editorial',
        bodyFont: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
        displayFont: '"Playfair Display", Georgia, serif',
      };
    default:
      return {
        label: 'Bailey Default',
        bodyFont: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
        displayFont: '"Outfit", ui-sans-serif, system-ui, sans-serif',
      };
  }
}

export function getPortalCardClass(prefs: ClientPortalPreferences): string {
  const radius =
    prefs.cardRadius === 'sharp'
      ? 'rounded-lg'
      : prefs.cardRadius === 'balanced'
      ? 'rounded-2xl'
      : 'rounded-3xl';

  const pad = prefs.density === 'compact' ? 'p-4 sm:p-5' : 'p-6 sm:p-7';

  const surface =
    prefs.surfaceMode === 'dark'
      ? 'bg-slate-900 dark:bg-slate-900 text-slate-100 dark:text-slate-100 border-slate-700 dark:border-slate-700'
      : prefs.surfaceMode === 'frosted'
      ? 'bg-white/85 dark:bg-white/85 backdrop-blur-md text-slate-900 dark:text-slate-900 border-slate-200/90 dark:border-slate-200/90'
      : prefs.surfaceMode === 'light'
      ? 'bg-white dark:bg-white text-slate-900 dark:text-slate-900 border-slate-200 dark:border-slate-200'
      : 'bg-white/95 backdrop-blur-sm text-slate-800 border-sky-300';

  const depth =
    prefs.cardElevation === 'flat'
      ? 'border shadow-none'
      : prefs.cardElevation === 'soft'
      ? 'border shadow-md'
      : 'border-2 shadow-[0_6px_0_0_rgba(14,165,233,0.14)]';

  return `${radius} ${pad} ${surface} ${depth} transition-all duration-150`;
}

export function getPortalCanvasStyle(
  prefs: ClientPortalPreferences,
  accentHex: string,
): CSSProperties {
  const fonts = getPortalFontFamilies(prefs.fontPairing);
  const scaleSize =
    prefs.textScale === 'compact' ? '14px' : prefs.textScale === 'large' ? '17px' : '15.5px';

  const isDark = prefs.surfaceMode === 'dark';
  const baseBg =
    prefs.surfaceMode === 'dark'
      ? '#090f1e'
      : prefs.surfaceMode === 'light'
      ? '#f8fafc'
      : prefs.surfaceMode === 'frosted'
      ? '#eef4fb'
      : 'transparent';

  let backgroundImage = 'none';
  let backgroundSize: string | undefined;

  if (prefs.canvasPattern === 'mesh') {
    const glowA = hexToRgba(accentHex, isDark ? 0.2 : 0.11);
    const glowB = isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(14, 165, 233, 0.1)';
    backgroundImage = `radial-gradient(at 14% 8%, ${glowA} 0px, transparent 52%), radial-gradient(at 88% 20%, ${glowB} 0px, transparent 48%)`;
  } else if (prefs.canvasPattern === 'grid') {
    const lineColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.05)';
    backgroundImage = `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`;
    backgroundSize = '28px 28px';
  } else if (prefs.canvasPattern === 'dots') {
    const dotColor = isDark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(37, 99, 235, 0.12)';
    backgroundImage = `radial-gradient(${dotColor} 1.3px, transparent 1.3px)`;
    backgroundSize = '20px 20px';
  }

  return {
    backgroundColor: baseBg,
    backgroundImage,
    backgroundSize,
    fontFamily: fonts.bodyFont,
    fontSize: scaleSize,
    ['--portal-display-font' as string]: fonts.displayFont,
    ['--portal-accent' as string]: accentHex,
    ['--portal-accent-contrast' as string]: getContrastTextColor(accentHex),
  };
}
