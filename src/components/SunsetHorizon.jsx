import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlurIconSwap } from './BlurIconSwap';
import { DooMoon, DooSun, DooSunset } from './DooIcons';

gsap.registerPlugin(ScrollTrigger);

/**
 * SunsetHorizon — Full-width OKLCH gradient band that links scroll position to theme polarity.
 * Scrolling past the horizon midpoint flips Light <-> Dark mode ("sunset scroll").
 */
export function SunsetHorizon({
  theme,
  baseTheme,
  sunsetEnabled,
  pastSunset,
  onCrossSunset,
  onToggleSunsetEnabled,
}) {
  const bandRef = useRef(null);
  const orbRef = useRef(null);
  const glowRef = useRef(null);
  const onCrossRef = useRef(onCrossSunset);

  useEffect(() => {
    onCrossRef.current = onCrossSunset;
  }, [onCrossSunset]);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateOrb = (p) => {
      document.documentElement.style.setProperty('--sunset-progress', p.toFixed(3));
      if (!prefersReduced && orbRef.current && glowRef.current) {
        // Exact quadratic Bezier curve matching `M 24 54 Q 130 -14 236 54`
        const x = 24 + p * 212;
        const y = 54 - 136 * p * (1 - p);
        orbRef.current.setAttribute('cx', x.toFixed(1));
        orbRef.current.setAttribute('cy', y.toFixed(1));
        glowRef.current.setAttribute('cx', x.toFixed(1));
        glowRef.current.setAttribute('cy', y.toFixed(1));
      }
    };

    // Always place orb at exact left start (24, 54) before any scroll occurs
    updateOrb(0);

    const ctx = gsap.context(() => {
      // Smoothly glide the sun from left start (24, 54) across the zenith to right horizon (236, 54)
      const arcTrigger = ScrollTrigger.create({
        trigger: band,
        start: 'top 82%',
        end: 'bottom 22%',
        onUpdate: (self) => updateOrb(self.progress),
        onRefresh: (self) => updateOrb(self.progress),
      });

      // Trigger the Light <-> Dark sunset flip cleanly at the center of the band
      ScrollTrigger.create({
        trigger: band,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => onCrossRef.current(true),
        onLeaveBack: () => onCrossRef.current(false),
      });

      updateOrb(arcTrigger.progress);
    }, band);

    return () => ctx.revert();
  }, []);

  const topModeLabel = baseTheme === 'light' ? 'Cream · Light' : 'Ink · Dark';
  const bottomModeLabel = baseTheme === 'light' ? 'Ink · Dark' : 'Cream · Light';

  return (
    <div
      id="sunset-horizon"
      ref={bandRef}
      className="sunset-band"
      aria-label="Sunset scroll theme transition"
    >
      <div className="wrap">
        <div className="sunset-band__inner">
          <div className="sunset-band__side">
            <BlurIconSwap
              showSecond={baseTheme === 'dark'}
              first={<DooSun size={20} />}
              second={<DooMoon size={20} />}
              size={20}
            />
            <div>
              <div className="sunset-band__caption">Above horizon</div>
              <div className="sunset-band__mode">{topModeLabel}</div>
            </div>
          </div>

          <div className="sunset-orb-track" aria-hidden="true">
            <svg className="sunset-orb-svg" viewBox="0 0 260 76" fill="none">
              <defs>
                <linearGradient id="sunsetArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--curve-mid)" />
                  <stop offset="50%" stopColor="var(--orchid)" />
                  <stop offset="100%" stopColor="var(--curve-start)" />
                </linearGradient>
                <radialGradient id="orbHalo" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--orchid)" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="var(--orchid)" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Dashed trajectory arc */}
              <path
                d="M 24 54 Q 130 -14 236 54"
                stroke="url(#sunsetArcGrad)"
                strokeWidth="1.5"
                strokeDasharray="4 5"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Horizon line */}
              <line
                x1="8"
                y1="54"
                x2="252"
                y2="54"
                stroke="var(--alpha-hairline-strong)"
                strokeWidth="1"
              />
              {/* Glowing celestial orb initialized at the exact left horizon start (24, 54) */}
              <circle ref={glowRef} cx="24" cy="54" r="22" fill="url(#orbHalo)" />
              <circle
                ref={orbRef}
                cx="24"
                cy="54"
                r="8.5"
                fill="var(--orchid)"
                stroke="var(--bg)"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="sunset-band__side sunset-band__side--right">
            <div>
              <div className="sunset-band__caption">Below horizon</div>
              <div className="sunset-band__mode">{bottomModeLabel}</div>
            </div>
            <BlurIconSwap
              showSecond={baseTheme === 'light'}
              first={<DooSun size={20} />}
              second={<DooMoon size={20} />}
              size={20}
            />
          </div>
        </div>

        <div className="sunset-band__controls">
          <button
            type="button"
            className="sunset-chip"
            aria-pressed={sunsetEnabled}
            onClick={onToggleSunsetEnabled}
          >
            <BlurIconSwap
              showSecond={!sunsetEnabled}
              first={<DooSunset size={16} />}
              second={theme === 'dark' ? <DooMoon size={16} /> : <DooSun size={16} />}
              size={16}
            />
            <span>
              Sunset Scroll: {sunsetEnabled ? 'Active' : 'Paused'}
              {sunsetEnabled ? (pastSunset ? ' · Crossed dusk' : ' · Scroll to flip') : ''}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
