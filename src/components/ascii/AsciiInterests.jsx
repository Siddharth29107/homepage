import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { PROFILE } from '../../data/portfolioData';
import {
  ASCII_RAMP,
  PARTICLE_COUNT,
  buildCameraShape,
  buildGithubShape,
  buildGreninjaShape,
  buildHiShape,
  buildLiverpoolShape,
  buildVinylShape,
} from './asciiShapes';

const INTEREST_META = {
  hi: {
    caption: '( hi )',
  },
  building: {
    caption: '( github · @Siddharth29107 )',
  },
  football: {
    caption: "( l.f.c. · you'll never walk alone )",
  },
  music: {
    caption: '( 33⅓ rpm · always spinning )',
  },
  pokemon: {
    caption: '( greninja · water shuriken )',
  },
  movies: {
    caption: '( 24 frames per second )',
  },
};

/**
 * Computes theme-aware cool periwinkle-lavender (#D3D3FF) RGB strings for ASCII shading & glow rim.
 * - Dark mode: deep periwinkle -> exact #D3D3FF pastel lavender -> luminous white-lavender rim
 * - Light mode: rich indigo-periwinkle -> vivid lavender -> soft #D3D3FF flash on cursor push
 */
function getGlyphColor(density, excite, isSpecial, isDark) {
  const d = Math.max(0, Math.min(1, density));
  const e = Math.max(0, Math.min(1, excite));

  if (isSpecial) {
    // Flame / L.F.C. crest / projector beam highlight harmonized with cool lavender
    if (isDark) {
      const r = Math.round(235 + d * 20);
      const g = Math.round(232 + d * 23);
      const b = 255;
      return `rgb(${r}, ${g}, ${b})`;
    }
    const r = Math.round(72 + d * 42);
    const g = Math.round(68 + d * 44);
    const b = Math.round(205 + d * 42);
    return `rgb(${r}, ${g}, ${b})`;
  }

  if (isDark) {
    // Base: cool periwinkle (118, 120, 238) -> exact #D3D3FF (211, 211, 255) -> glowing rim (245, 245, 255)
    const r = Math.round(118 + d * 93 + e * 44);
    const g = Math.round(120 + d * 91 + e * 44);
    const b = Math.round(238 + d * 17);
    return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
  }

  // Light mode (archival cream background): high-contrast deep periwinkle -> vivid lavender -> #D3D3FF flash
  const r = Math.round(62 + (1 - d) * 66 + e * 85);
  const g = Math.round(62 + (1 - d) * 66 + e * 85);
  const b = Math.round(174 + (1 - d) * 52 + e * 30);
  return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
}

/**
 * AsciiInterests — Free-flowing 60fps spring-physics ASCII sculpture under "My interests".
 * - Base shape says "Hi"
 * - Hovering any underlined word ("football", "music", "pokemon", "movies") immediately
 *   morphs the ASCII art (just like mridul.sh!), returning cleanly when you move off.
 * - Clicking a word LOCKS that ASCII art in place until you click another word or `( back to hi )`.
 */
export const AsciiInterests = forwardRef(function AsciiInterests({ theme }, ref) {
  const [lockedShape, setLockedShape] = useState('hi');
  const [hoveredShape, setHoveredShape] = useState(null);

  const displayedShape = hoveredShape || lockedShape;

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const shapesCacheRef = useRef(null);
  const particlesRef = useRef([]);
  const activeShapeRef = useRef('hi');
  const themeRef = useRef(theme);
  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    active: false,
    down: false,
    trail: [],
  });
  const leaveTimerRef = useRef(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Apply brisk, silky swirl impulse ONLY when the displayed target actually changes
  const triggerSwirl = useCallback((nextKey) => {
    if (activeShapeRef.current === nextKey) return;
    activeShapeRef.current = nextKey;

    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth : 460;
    const h = canvas ? canvas.clientHeight : 380;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const particles = particlesRef.current;
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      const dx = p.x - cx;
      const dy = p.y - cy;
      const dist = Math.hypot(dx, dy) + 1;
      const swirl = (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 5) * 0.45);
      p.vx += (-dx / dist) * 2.4 + (-dy / dist) * swirl;
      p.vy += (-dy / dist) * 2.4 + (dx / dist) * swirl;
      p.excite = 0.72;
    }
  }, []);

  // Sync displayedShape (hovered preview or locked selection) to the physics engine
  useEffect(() => {
    triggerSwirl(displayedShape);
  }, [displayedShape, triggerSwirl]);

  // Click handler: locks chosen shape (or toggles back to 'hi' if clicking the already-locked word)
  const lockShape = useCallback((shapeKey) => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredShape(null);
    setLockedShape((prev) => (prev === shapeKey && shapeKey !== 'hi' ? 'hi' : shapeKey));
  }, []);

  // Hover preview handlers (smoothly morph on hover, revert to lockedShape on leave)
  const handleWordEnter = useCallback((shapeKey) => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredShape(shapeKey);
  }, []);

  const handleWordLeave = useCallback(() => {
    if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      setHoveredShape(null);
      leaveTimerRef.current = null;
    }, 90);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      morphTo: (key) => {
        setHoveredShape(null);
        setLockedShape(key);
      },
    }),
    []
  );

  // Main 60fps ASCII spring-physics canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    if (!shapesCacheRef.current) {
      shapesCacheRef.current = {
        hi: buildHiShape(),
        building: buildGithubShape(),
        football: buildLiverpoolShape(),
        music: buildVinylShape(),
        pokemon: buildGreninjaShape(),
        movies: buildCameraShape(),
      };
    }

    let width = Math.max(280, stage.clientWidth || 460);
    let height = Math.max(280, stage.clientHeight || 390);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(260, stage.clientWidth || 460);
      height = Math.max(260, stage.clientHeight || 390);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const initialTargets = shapesCacheRef.current.hi;
    const scale0 = Math.min(width, height) * 0.43;
    particlesRef.current = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const t = initialTargets[i % initialTargets.length];
      return {
        x: width * 0.5 + (t?.nx || 0) * scale0,
        y: height * 0.5 + (t?.ny || 0) * scale0,
        vx: 0,
        vy: 0,
        excite: 0,
        seed: (i * 13) % 100,
      };
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    let rafId = null;
    const startTime = performance.now();

    const render = (now) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible) return;

      const t = (now - startTime) * 0.001;
      const shapeKey = activeShapeRef.current;
      const targets = shapesCacheRef.current[shapeKey] || shapesCacheRef.current.hi;
      const particles = particlesRef.current;
      const isDark = themeRef.current === 'dark';

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusScale = Math.min(width, height) * 0.44;
      const fontSize = Math.max(9, Math.min(13, Math.round(width / 38)));

      ctx.font = `600 ${fontSize}px ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const ptr = pointerRef.current;
      const repelRadius = ptr.down ? 105 : 74;
      const repelForce = ptr.down ? 16 : 9.5;

      const vinylSpin = t * 1.45;
      const vinylTilt = 0.52;
      const cosTilt = Math.cos(vinylTilt);
      const reelSpin = t * 2.1;
      const shurikenSpin = t * 4.4;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const src = targets[i % targets.length];

        let tx = cx;
        let ty = cy;
        let density = src.density ?? 0.6;
        const isSpecial = Boolean(src.special);

        if (shapeKey === 'music') {
          const a = src.vAngle + vinylSpin;
          const rx = Math.cos(a) * src.vr;
          const ry = Math.sin(a) * src.vr;
          const wobbleY = Math.sin(t * 1.2) * 0.04;

          tx = cx + rx * radiusScale * 1.04;
          ty = cy + ry * cosTilt * radiusScale * 1.04 + wobbleY * radiusScale;

          const glint = Math.pow(Math.abs(Math.cos(a - 0.7)), 5) * 0.42;
          density = src.isRim
            ? 0.96
            : src.isLabel
              ? 0.82
              : Math.min(1, 0.34 + src.grooveWave * 0.38 + glint);
        } else if (shapeKey === 'movies' && src.reelCenter) {
          const a = src.reelAngle + reelSpin * src.reelCenter.dir;
          tx = cx + (src.reelCenter.cx + Math.cos(a) * src.reelRadius) * radiusScale * 1.05;
          ty = cy + (src.reelCenter.cy + Math.sin(a) * src.reelRadius) * radiusScale * 1.05;
          density = src.density;
        } else if (shapeKey === 'pokemon' && src.shurikenCenter) {
          // Rapidly spinning 4-blade Water Shuriken gleaming beside Greninja's hand!
          const a = src.shurikenAngle + shurikenSpin;
          const hoverY = Math.sin(t * 3.1) * 0.025;
          tx = cx + (src.shurikenCenter.cx + Math.cos(a) * src.shurikenRadius) * radiusScale * 1.06;
          ty = cy + (src.shurikenCenter.cy + hoverY + Math.sin(a) * src.shurikenRadius) * radiusScale * 1.06;
          density = Math.min(1, src.density + (Math.sin(t * 10 + p.seed) * 0.5 + 0.5) * 0.16);
        } else {
          // Sculpted "Hi", Liverpool Liver Bird, Greninja, or Cinema Camera body
          const breatheX = Math.sin(t * 1.5 + src.ny * 2.4 + p.seed * 0.05) * 2.0;
          const breatheY = Math.cos(t * 1.2 + src.nx * 2.2) * 2.0;

          let fx = 0;
          let fy = 0;
          if (shapeKey === 'pokemon' && src.isScarf) {
            // Subtle ninja wind ripple flowing along Greninja's trailing tongue-scarf!
            const distFromNeck = Math.max(0, -src.nx - 0.3);
            fy = Math.sin(t * 5.2 + src.nx * 6.5) * (5.5 * distFromNeck + 2.0);
            fx = Math.cos(t * 4.0 + src.ny * 4.0) * 1.8;
          } else if (shapeKey === 'movies' && isSpecial) {
            const pulse = (t * 2.4 + p.seed * 0.08) % 1;
            fx = pulse * 14;
            density = 0.25 + (1 - pulse) * 0.55;
          } else if (shapeKey === 'football' && !isSpecial) {
            // Subtle proud wing lift breath on the Liver Bird
            fy = Math.sin(t * 2.2 + Math.abs(src.nx) * 2.5) * 2.2;
          } else if (shapeKey === 'building' && src.isTentacle) {
            // Gentle playful wave along Octocat's left tentacle tail
            const distFromBody = Math.max(0, -src.nx - 0.24);
            fy = Math.sin(t * 3.8 + src.nx * 5.8) * (7.2 * distFromBody + 1.8);
            fx = Math.cos(t * 3.1 + src.ny * 4.2) * 1.6;
          } else if (shapeKey === 'building' && isSpecial) {
            // Twinkling commit spark beside Octocat
            const twinkle = Math.sin(t * 5.5 + p.seed * 0.15) * 0.5 + 0.5;
            fy = Math.sin(t * 2.6 + p.seed) * 2.4;
            density = 0.48 + twinkle * 0.52;
          }

          tx = cx + src.nx * radiusScale * 1.06 + (prefersReduced ? 0 : breatheX + fx);
          ty = cy + src.ny * radiusScale * 1.06 + (prefersReduced ? 0 : breatheY + fy);
        }

        if (prefersReduced) {
          p.x = tx;
          p.y = ty;
          p.vx = 0;
          p.vy = 0;
          p.excite = 0;
        } else {
          // Snappy, fluid spring-mass physics — locks smoothly into shape in ~220ms
          const stiffness = 0.21;
          const damping = 0.71;
          let ax = (tx - p.x) * stiffness;
          let ay = (ty - p.y) * stiffness;

          if (ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < repelRadius && dist > 0.1) {
              const force = Math.pow(1 - dist / repelRadius, 1.55) * repelForce;
              ax += (dx / dist) * force;
              ay += (dy / dist) * force;
              p.excite = Math.min(1, p.excite + (1 - dist / repelRadius) * 0.55);
            }
          }

          p.vx = (p.vx + ax) * damping;
          p.vy = (p.vy + ay) * damping;
          p.x += p.vx;
          p.y += p.vy;

          const speed = Math.hypot(p.vx, p.vy);
          p.excite = Math.max(0, Math.min(1, p.excite * 0.91 + speed * 0.032));
        }

        const jitter = p.excite > 0.25 ? Math.floor((t * 14 + p.seed) % 3) - 1 : 0;
        const rampIdx = Math.max(
          0,
          Math.min(
            ASCII_RAMP.length - 1,
            Math.round(density * (ASCII_RAMP.length - 1)) + jitter
          )
        );
        const glyph = ASCII_RAMP[rampIdx];

        ctx.fillStyle = getGlyphColor(density, p.excite, isSpecial, isDark);
        ctx.fillText(glyph, p.x, p.y);
      }

      if (ptr.active && !prefersReduced) {
        ctx.fillStyle = isDark ? 'rgba(235, 235, 255, 0.94)' : 'rgba(20, 18, 36, 0.84)';
        ctx.font = `700 ${fontSize + 2}px ui-monospace, monospace`;
        ctx.fillText('+', ptr.x, ptr.y);

        for (let k = ptr.trail.length - 1; k >= 0; k -= 1) {
          const dot = ptr.trail[k];
          dot.life -= 0.06;
          if (dot.life <= 0) {
            ptr.trail.splice(k, 1);
          } else {
            ctx.fillStyle = isDark
              ? `rgba(211, 211, 255, ${(dot.life * 0.65).toFixed(2)})`
              : `rgba(104, 104, 224, ${(dot.life * 0.55).toFixed(2)})`;
            ctx.fillText('+', dot.x, dot.y);
          }
        }
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const handlePointerMove = (event) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const ptr = pointerRef.current;

    if (ptr.active && Math.hypot(x - ptr.x, y - ptr.y) > 16) {
      ptr.trail.push({ x: ptr.x, y: ptr.y, life: 0.7 });
      if (ptr.trail.length > 6) ptr.trail.shift();
    }
    ptr.x = x;
    ptr.y = y;
    ptr.active = true;
  };

  const handlePointerDown = (event) => {
    handlePointerMove(event);
    pointerRef.current.down = true;
  };

  const handlePointerUp = () => {
    pointerRef.current.down = false;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    pointerRef.current.down = false;
  };

  const wordBtn = (key, label) => {
    const isDisplayed = displayedShape === key;
    const isLocked = lockedShape === key;
    return (
      <button
        type="button"
        className={`interest-word ${isDisplayed ? 'interest-word--active' : ''}`}
        aria-pressed={isLocked}
        onMouseEnter={() => handleWordEnter(key)}
        onMouseLeave={handleWordLeave}
        onFocus={() => handleWordEnter(key)}
        onBlur={handleWordLeave}
        onClick={() => lockShape(key)}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="interests-layout">
      {/* Left Column: Equal-size editorial prose (builder first -> interests) + "( back to hi )" when locked */}
      <div className="interests-copy">
        <p className="interests-prose">
          I&apos;m Siddharth, I&apos;m usually{' '}
          <a
            href={PROFILE.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`interest-word interest-word--link ${displayedShape === 'building' ? 'interest-word--active' : ''}`}
            onMouseEnter={() => handleWordEnter('building')}
            onMouseLeave={handleWordLeave}
            onFocus={() => handleWordEnter('building')}
            onBlur={handleWordLeave}
            onClick={() => {
              if (leaveTimerRef.current) {
                window.clearTimeout(leaveTimerRef.current);
                leaveTimerRef.current = null;
              }
              setHoveredShape(null);
              setLockedShape('building');
            }}
          >
            building things
            <span className="interest-word__arrow" aria-hidden="true">
              ↗
            </span>
          </a>{' '}
          for the web, obsessing over how an interface feels, or tinkering with an idea just to
          see if I can make it work.
        </p>

        <p className="interests-prose">
          When I&apos;m not doing any of that, I like to watch {wordBtn('football', 'football')},
          listen to some {wordBtn('music', 'music')} when I&apos;m working, play a bit of{' '}
          {wordBtn('pokemon', 'pokemon')} here and there and indulge in{' '}
          {wordBtn('movies', 'movies')} in my free time.
        </p>

        {lockedShape !== 'hi' && (
          <div className="interests-hint-row">
            <button
              type="button"
              className="interests-reset"
              onClick={() => {
                setHoveredShape(null);
                setLockedShape('hi');
              }}
            >
              ( back to hi )
            </button>
          </div>
        )}
      </div>

      {/* Right Column: Live 60fps Free-Flowing ASCII Art Canvas */}
      <div className="ascii-stage-col">
        <div
          ref={stageRef}
          className="ascii-stage"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          aria-label={`Interactive ASCII art sculpture currently showing ${displayedShape}`}
        >
          <canvas ref={canvasRef} className="ascii-stage__canvas" />
        </div>
        <p className="ascii-caption" aria-live="polite">
          {INTEREST_META[displayedShape]?.caption}
        </p>
      </div>
    </div>
  );
});
