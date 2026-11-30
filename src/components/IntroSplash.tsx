import { useEffect, useRef, useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';

export interface IntroSplashOverride {
  brandText: string;
  brandSymbol: string;
  subtitle: string;
  skipLabel: string;
  durationSeconds: number;
  animationStyle: 'sheen' | 'rise' | 'zoom';
}

interface IntroSplashProps {
  osPrefersReduced: boolean;
  onStartTransition?: () => void;
  onComplete: () => void;
  overrideIntro?: IntroSplashOverride;
}

export function IntroSplash({
  osPrefersReduced,
  onStartTransition,
  onComplete,
  overrideIntro,
}: IntroSplashProps) {
  const { siteContent } = useSiteContent();
  const p = siteContent.popups;

  const rawBrandText = overrideIntro ? overrideIntro.brandText : p.introBrandText;
  const brandSymbol = overrideIntro ? overrideIntro.brandSymbol : p.introBrandSymbol;
  const brandText = brandSymbol
    ? rawBrandText.replace(/\s*®\s*$/, '').trim()
    : rawBrandText;
  const subtitle = overrideIntro ? overrideIntro.subtitle : p.introSubtitle;
  const skipLabel = overrideIntro ? overrideIntro.skipLabel : p.introSkipLabel;
  const durationSeconds = overrideIntro ? overrideIntro.durationSeconds : p.introDurationSeconds;
  const animationStyle = overrideIntro ? overrideIntro.animationStyle : p.introAnimationStyle;

  const [fadingOut, setFadingOut] = useState(false);
  const startedRef = useRef(false);
  const onStartTransitionRef = useRef(onStartTransition);
  const onCompleteRef = useRef(onComplete);

  onStartTransitionRef.current = onStartTransition;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const holdMs = osPrefersReduced
      ? 800
      : Math.max(800, Math.round(durationSeconds * 1000));
    const fadeDurationMs = 700;

    const fadeTimer = window.setTimeout(() => {
      if (startedRef.current) return;
      startedRef.current = true;
      setFadingOut(true);
      onStartTransitionRef.current?.();
    }, holdMs);

    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, holdMs + fadeDurationMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [osPrefersReduced, durationSeconds]);

  const handleSkip = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    setFadingOut(true);
    onStartTransitionRef.current?.();
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 550);
  };

  const titleAnimClass =
    animationStyle === 'zoom'
      ? 'intro-zoom-anim'
      : animationStyle === 'rise'
        ? 'intro-brand-anim text-slate-900 dark:text-slate-900'
        : 'intro-sheen-text';

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={handleSkip}
      className={`fixed inset-0 z-[80] bg-white dark:bg-white warm:bg-white text-slate-900 dark:text-slate-900 flex flex-col items-center justify-center px-6 text-center select-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fadingOut
          ? 'opacity-0 scale-[1.03] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      <div className="max-w-2xl mx-auto flex flex-col items-center">
        <div className="mb-6 w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden shadow-2xl shadow-cyan-600/30 border-3 border-cyan-500 intro-zoom-anim flex items-center justify-center bg-[#1b1f25]">
          <img
            src="/images/logo.png"
            alt="Bailey's car interior cleaning service ® Logo"
            className="w-full h-full object-cover"
          />
        </div>
        <h1
          className={`${titleAnimClass} font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight`}
        >
          {brandText}
          {brandSymbol && (
            <sup className="text-blue-600 dark:text-blue-600 text-[0.42em] font-extrabold align-super ml-1">
              {brandSymbol}
            </sup>
          )}
        </h1>

        <div
          aria-hidden="true"
          className="intro-line-anim mt-4 mb-4 h-1 w-28 sm:w-36 rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500"
        />

        <p className="intro-sub-anim font-display text-base sm:text-xl font-semibold tracking-wide text-slate-600 dark:text-slate-600">
          {subtitle}
        </p>
      </div>

      {skipLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="intro-sub-anim mt-12 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
        >
          {skipLabel}
        </button>
      )}
    </div>
  );
}
