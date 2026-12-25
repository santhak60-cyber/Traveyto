import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { SantaTravelBot } from './SantaTravelBot';
import { TripWizardPrefill } from '../types';

// Automatically show Christmas & New Year decorations through January 31, 2027 (inclusive).
const FESTIVE_END_MS = new Date(2027, 0, 31, 23, 59, 59, 999).getTime();
const BANNER_DISMISS_KEY = 'traveyto_festive_banner_2026_dismissed';

export function isFestiveSeasonActive(now: Date = new Date()): boolean {
  return now.getTime() <= FESTIVE_END_MS;
}

/**
 * Sleek, dismissible Christmas & New Year top announcement bar styled in
 * Deep Teal (#123740) and Antique Gold (#B59410).
 */
export function FestiveBanner() {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(BANNER_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(BANNER_DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  };

  return (
    <div
      role="region"
      aria-label="Merry Christmas and New Year announcement"
      className="relative z-40 overflow-hidden bg-gradient-to-r from-[#0D2B33] via-[#123740] to-[#6E5908] text-light-on-primary border-b border-antique-gold/60"
    >
      {/* Subtle decorative snowflake & star accents (never blocks clicks) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-25"
        preserveAspectRatio="none"
        viewBox="0 0 1200 48"
      >
        <g fill="#E9D16B">
          <path d="M58 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M188 26l1.5 3.5 3.5 1.5-3.5 1.5L188 36l-1.5-3.5L183 31l3.5-1.5z" />
          <path d="M1018 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M1132 24l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
        </g>
        <g
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d="M122 18v12M116 24h12M118 20l8 8M126 20l-8 8" />
          <path d="M1078 18v12M1072 24h12M1074 20l8 8M1082 20l-8 8" />
        </g>
      </svg>

      <div className="relative max-w-7xl mx-auto px-9 sm:px-12 py-2 flex items-center justify-center text-center min-h-[38px]">
        <p className="font-label text-[11.5px] sm:text-[13px] font-semibold tracking-wide text-light-on-primary leading-snug">
          <span aria-hidden="true">🎄 </span>
          <span>
            Merry Christmas &amp; Happy New Year! Celebrate the season with{' '}
            <span className="text-[#F5DC7A]">Traveyto Divine Moments</span>
          </span>
          <span aria-hidden="true"> ✨</span>
        </p>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss Christmas and New Year banner"
          className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-light-on-primary/80 hover:text-light-on-primary hover:bg-white/15 transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Cute tilted red-and-white Santa cap SVG positioned on the top-left corner
 * of the starting letter "T" in the navbar brand title.
 */
export function SantaHatIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 34"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.22)] ${className}`}
    >
      {/* Red cap body */}
      <path
        d="M8 22C9.5 11.5 16.5 5 25.5 5.2C30.8 5.3 34.2 8.2 35.8 11.8C32.2 9.4 27.6 10.6 25.2 14C23.5 16.4 23.4 19.6 23.8 22H8Z"
        fill="#C92A2A"
      />
      {/* Soft red highlight */}
      <path
        d="M12.5 18.5C14 11.6 19.2 7.5 25 7.4C22.4 9.5 20.6 13.4 20.1 18.5H12.5Z"
        fill="#E03131"
        opacity="0.7"
      />
      {/* Curved back droop */}
      <path
        d="M25.5 5.2C31.2 5.4 35.6 9.5 36.2 15.2C33.4 14.4 31.8 12.2 31.2 10.6C29.5 8.2 27.7 6.5 25.5 5.2Z"
        fill="#991B1B"
      />
      {/* Fluffy white brim */}
      <rect
        x="4.5"
        y="19.5"
        width="23.5"
        height="7.5"
        rx="3.75"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="0.9"
      />
      {/* Pom-pom */}
      <circle
        cx="35.8"
        cy="16.2"
        r="3.6"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="0.9"
      />
    </svg>
  );
}

interface SnowflakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  driftPx: number;
  variant: 'dot-white' | 'dot-gold' | 'flake';
}

const SNOWFLAKE_COUNT = 26;

function buildSnowflakes(): SnowflakeSpec[] {
  const flakes: SnowflakeSpec[] = [];
  for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
    // Deterministic pseudo-random spread across the viewport so renders stay stable.
    const seed = (i * 37 + 13) % 100;
    const seed2 = (i * 53 + 29) % 100;
    const variant: SnowflakeSpec['variant'] =
      i % 5 === 0 ? 'flake' : i % 3 === 0 ? 'dot-gold' : 'dot-white';
    flakes.push({
      id: i,
      leftPct: (i * 3.9 + (seed % 4)) % 98,
      sizePx:
        variant === 'flake'
          ? 10 + (seed % 6)
          : 4 + (seed2 % 5),
      durationSec: 12 + (seed % 11) + (seed2 % 3),
      delaySec: -((i * 1.9 + (seed % 7)) % 22),
      opacity: 0.34 + ((seed2 % 36) / 100),
      driftPx: (i % 2 === 0 ? 1 : -1) * (16 + (seed % 26)),
      variant,
    });
  }
  return flakes;
}

/**
 * Lightweight pure-CSS snowfall + ONE-TIME 20-second diagonal flying Santa sleigh
 * & reindeer inline SVG silhouette that transitions into the interactive Santa
 * Travel Assistant Bot peeking from the left edge. Snowfall and sleigh stay
 * strictly `pointer-events-none`.
 */
interface FestiveOverlaysProps {
  onOpenFullSummary?: (prefill: TripWizardPrefill) => void;
}

export function FestiveOverlays({ onOpenFullSummary }: FestiveOverlaysProps) {
  const snowflakes = useMemo(() => buildSnowflakes(), []);
  const [sleighDone, setSleighDone] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Safety fallback in case a backgrounded browser tab delays or skips animationend.
  useEffect(() => {
    if (sleighDone) return;
    const timer = window.setTimeout(() => setSleighDone(true), 20800);
    return () => window.clearTimeout(timer);
  }, [sleighDone]);

  return (
    <>
      <div
        aria-hidden="true"
        className="festive-overlays fixed inset-0 z-[25] pointer-events-none overflow-hidden select-none"
      >
        {/* Gentle Snowfall Layer */}
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="festive-snowflake absolute -top-6 will-change-transform"
            style={
              {
                left: `${flake.leftPct}%`,
                width: flake.variant === 'flake' ? 'auto' : `${flake.sizePx}px`,
                height: flake.variant === 'flake' ? 'auto' : `${flake.sizePx}px`,
                fontSize: flake.variant === 'flake' ? `${flake.sizePx}px` : undefined,
                opacity: flake.opacity,
                animationDuration: `${flake.durationSec}s`,
                animationDelay: `${flake.delaySec}s`,
                ['--snow-drift' as string]: `${flake.driftPx}px`,
              } as React.CSSProperties
            }
          >
            {flake.variant === 'flake' ? (
              <span className="leading-none text-[#D4B43A] drop-shadow-[0_0_2px_rgba(255,255,255,0.95)]">
                ❄
              </span>
            ) : flake.variant === 'dot-gold' ? (
              <span className="block w-full h-full rounded-full bg-[#D9B83C]/85 shadow-[0_0_5px_rgba(255,255,255,0.8)]" />
            ) : (
              <span className="block w-full h-full rounded-full bg-white shadow-[0_0_4px_rgba(18,55,64,0.28)]" />
            )}
          </span>
        ))}

        {/* One-Time Flying Santa Sleigh & Reindeer (Bottom-Left -> Top-Right, 20s) */}
        {!sleighDone && (
          <div
            className="festive-sleigh-track absolute left-0 bottom-0 will-change-transform pointer-events-none"
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) {
                setSleighDone(true);
              }
            }}
          >
          <div className="festive-sleigh-bob">
            <svg
              viewBox="0 0 360 112"
              fill="none"
              aria-hidden="true"
              className="w-[210px] sm:w-[270px] lg:w-[320px] h-auto -rotate-[10deg] drop-shadow-[0_4px_12px_rgba(255,255,255,0.55)] opacity-95 pointer-events-none select-none overflow-visible"
            >
              {/* Fading antique-gold & white stardust trail behind the sleigh runners */}
              <g>
                <circle className="festive-sparkle s1" cx="62" cy="76" r="2.2" fill="#F5DC7A" />
                <circle className="festive-sparkle s2" cx="46" cy="80" r="1.7" fill="#FFFFFF" />
                <circle className="festive-sparkle s3" cx="30" cy="74" r="2.4" fill="#B59410" />
                <circle className="festive-sparkle s4" cx="16" cy="84" r="1.8" fill="#F5DC7A" />
                <circle className="festive-sparkle s5" cx="54" cy="64" r="1.6" fill="#FFFFFF" />
                <path
                  className="festive-sparkle s2"
                  d="M38 62l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2z"
                  fill="#F5DC7A"
                />
                <path
                  className="festive-sparkle s4"
                  d="M22 68l0.9 2.4 2.4 0.9-2.4 0.9-0.9 2.4-0.9-2.4-2.4-0.9 2.4-0.9z"
                  fill="#FFFFFF"
                />
                <path
                  className="festive-sparkle s1"
                  d="M66 56l0.9 2.3 2.3 0.9-2.3 0.9-0.9 2.3-0.9-2.3-2.3-0.9 2.3-0.9z"
                  fill="#B59410"
                />
              </g>

              {/* Reins connecting sleigh to galloping reindeer */}
              <path
                className="festive-reins-sway"
                d="M142 64C178 66 206 62 238 54C264 47 288 45 314 40"
                stroke="#B59410"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                className="festive-reins-sway"
                d="M142 67C182 70 214 64 246 57C272 51 294 49 316 44"
                stroke="#123740"
                strokeWidth="1.1"
                opacity="0.7"
                strokeLinecap="round"
              />

              {/* Sleigh + Santa group (lags slightly behind reindeer bob) */}
              <g className="festive-cart-pitch">
                {/* Antique Gold Sleigh Runner */}
                <path
                  d="M74 79H134C142 79 148 74 148 67"
                  stroke="#B59410"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M84 79L88 70M124 79L122 70"
                  stroke="#B59410"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* Deep Teal Sleigh Body + Gift Sack + Santa */}
                <g fill="#123740">
                  <path d="M80 56C80 50 86 46 90 46L94 60H128C134 60 140 56 144 50C145 59 140 71 129 71H88C82 71 78 65 80 56Z" />
                  {/* Gift Sack */}
                  <ellipse cx="98" cy="52" rx="8.8" ry="7.8" />
                  <circle cx="92" cy="45" r="3.2" />
                  {/* Small gold ribbon accent on sleigh */}
                  <path d="M90 65H127" stroke="#B59410" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
                  {/* Santa torso & head */}
                  <path d="M108 60C108 51 112 47 118 47C123 47 127 51 127 60H108Z" />
                  <circle cx="119" cy="42" r="5.2" />
                  {/* Tilted red Santa hat */}
                  <path d="M114 39C116 33 122 31 126 33L123 39H114Z" fill="#C92A2A" />
                  <circle cx="126.5" cy="33" r="1.9" fill="#FFFFFF" />
                  {/* Friendly waving arm pivoted at shoulder */}
                  <g transform="translate(124, 51)">
                    <g className="festive-santa-wave">
                      <path
                        d="M0 0L11 -6"
                        stroke="#123740"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                      <circle cx="11.5" cy="-6.3" r="1.9" fill="#C92A2A" />
                    </g>
                  </g>
                </g>
              </g>

              {/* Reindeer 1 (Back — leads sleigh slightly) */}
              <g transform="translate(188, 38)">
                <g className="festive-reindeer-bob r1">
                  {/* Back legs pivoted at hip (11, 24) */}
                  <g transform="translate(11, 24)">
                    <g className="festive-leg-back r1">
                      <path
                        d="M0 0L-6 9L-10 15"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4 1L-1 11L-3 17"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  {/* Front legs pivoted at shoulder (30, 24) */}
                  <g transform="translate(30, 24)">
                    <g className="festive-leg-front r1">
                      <path
                        d="M0 0L7 8L12 13"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M-3 1L3 10L6 16"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  {/* Body, neck, tail & antlers */}
                  <g fill="#123740">
                    <ellipse cx="21" cy="21" rx="14" ry="6.5" />
                    <path d="M30 18L39 8L46 10L44 14L37 13L34 22Z" />
                    <path d="M8 19L3 15" stroke="#123740" strokeWidth="2.3" strokeLinecap="round" />
                    <path
                      d="M40 8L38 1M39 4L35 3M42 8L44 0M43 4L47 3"
                      stroke="#123740"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    {/* Gold harness collar */}
                    <path d="M29 16L33 25" stroke="#B59410" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              </g>

              {/* Reindeer 2 (Middle — slightly staggered stride & height) */}
              <g transform="translate(240, 29)">
                <g className="festive-reindeer-bob r2">
                  <g transform="translate(11, 24)">
                    <g className="festive-leg-back r2">
                      <path
                        d="M0 0L-6 9L-10 15"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4 1L-1 11L-3 17"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  <g transform="translate(30, 24)">
                    <g className="festive-leg-front r2">
                      <path
                        d="M0 0L7 8L12 13"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M-3 1L3 10L6 16"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  <g fill="#123740">
                    <ellipse cx="21" cy="21" rx="14" ry="6.5" />
                    <path d="M30 18L39 8L46 10L44 14L37 13L34 22Z" />
                    <path d="M8 19L3 15" stroke="#123740" strokeWidth="2.3" strokeLinecap="round" />
                    <path
                      d="M40 8L38 1M39 4L35 3M42 8L44 0M43 4L47 3"
                      stroke="#123740"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <path d="M29 16L33 25" stroke="#B59410" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              </g>

              {/* Reindeer 3 (Lead Rudolph — out in front!) */}
              <g transform="translate(292, 20)">
                <g className="festive-reindeer-bob r3">
                  <g transform="translate(11, 24)">
                    <g className="festive-leg-back r3">
                      <path
                        d="M0 0L-6 9L-10 15"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M4 1L-1 11L-3 17"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  <g transform="translate(30, 24)">
                    <g className="festive-leg-front r3">
                      <path
                        d="M0 0L7 8L12 13"
                        stroke="#123740"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M-3 1L3 10L6 16"
                        stroke="#123740"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.82"
                      />
                    </g>
                  </g>
                  <g fill="#123740">
                    <ellipse cx="21" cy="21" rx="14" ry="6.5" />
                    <path d="M30 18L39 8L46 10L44 14L37 13L34 22Z" />
                    <circle cx="46.2" cy="10.5" r="2.3" fill="#E03131" />
                    <circle
                      className="festive-rudolph-glow"
                      cx="46.2"
                      cy="10.5"
                      r="5"
                      fill="#E03131"
                      opacity="0.35"
                    />
                    <path d="M8 19L3 15" stroke="#123740" strokeWidth="2.3" strokeLinecap="round" />
                    <path
                      d="M40 8L38 1M39 4L35 3M42 8L44 0M43 4L47 3"
                      stroke="#123740"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <path d="M29 16L33 25" stroke="#B59410" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              </g>
            </svg>
          </div>
          </div>
        )}
      </div>

      {/* Interactive Peeking Santa Travel Assistant Bot (outside pointer-events-none overlay) */}
      <SantaTravelBot
        visible={sleighDone}
        onOpenFullSummary={onOpenFullSummary}
      />
    </>
  );
}
