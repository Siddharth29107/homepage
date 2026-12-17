import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROFILE, PROJECTS, RAMBLINGS, SECTIONS } from './data/portfolioData';
import { AppleMusicVinylCard } from './components/AppleMusicVinylCard';
import { AsciiInterests } from './components/ascii/AsciiInterests';
import { BlurIconSwap } from './components/BlurIconSwap';
import { ContactBridge } from './components/ContactBridge';
import { GitHubPulseStrip } from './components/GitHubPulseStrip';
import { HeroGrainyHorizon } from './components/HeroGrainyHorizon';
import { MorphingRoleWord } from './components/MorphingRoleWord';
import { RightNowStrip } from './components/RightNowStrip';
import { SerifSearchDrawer } from './components/SerifSearchDrawer';
import { SunsetHorizon } from './components/SunsetHorizon';

const SpiderManSculpture = lazy(() => import('./components/SpiderManSculpture'));
import { FloatingProjectShowcase } from './components/projects/FloatingProjectShowcase';
import { fetchGitHubActivity, loadCachedGitHubActivity } from './services/githubSync';
import { BlurText } from './components/reactbits/BlurText';
import { ClickSpark } from './components/reactbits/ClickSpark';
import { Magnet } from './components/reactbits/Magnet';
import { SplitText } from './components/reactbits/SplitText';
import {
  DooArrowUpRight,
  DooCheck,
  DooChevronDown,
  DooClose,
  DooCopy,
  DooGitHub,
  DooInstagram,
  DooLinkedIn,
  DooMail,
  DooMoon,
  DooPhone,
  DooSearch,
  DooSun,
} from './components/DooIcons';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  // Base theme (Light Mode = archival cream + pitch black + electric orchid pink)
  const [baseTheme, setBaseTheme] = useState('light');
  // Sunset scroll flips active theme automatically when crossing the sunset horizon
  const [sunsetEnabled, setSunsetEnabled] = useState(true);
  const [pastSunset, setPastSunset] = useState(false);

  // Side-push Serif Search Drawer, open project full-page zoom, scrolled scrim, ramblings accordion, copy state
  const [searchOpen, setSearchOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [openRamblingId, setOpenRamblingId] = useState(RAMBLINGS[0].id);
  const [copiedKey, setCopiedKey] = useState(null);
  const [liveTrack, setLiveTrack] = useState(null);
  const [githubData, setGithubData] = useState(() => loadCachedGitHubActivity()?.data || null);
  const [githubLoading, setGithubLoading] = useState(() => !loadCachedGitHubActivity()?.data);

  const lenisRef = useRef(null);
  const progressBarRef = useRef(null);
  const appRef = useRef(null);
  const pageShellRef = useRef(null);
  const heroRef = useRef(null);
  const orchidLayerRef = useRef(null);
  const headlineLayerRef = useRef(null);
  const heroStageRef = useRef(null);
  const interestsRef = useRef(null);
  const activeThemeRef = useRef('light');

  const activeTheme =
    sunsetEnabled && pastSunset
      ? baseTheme === 'light'
        ? 'dark'
        : 'light'
      : baseTheme;

  // Keep latest theme readable inside pointer handlers without restarting listeners
  useEffect(() => {
    activeThemeRef.current = activeTheme;
    document.documentElement.dataset.theme = activeTheme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
/* Update <meta name="theme-color"> for cool midnight lavender dark mode */
    if (metaTheme) {
      metaTheme.setAttribute('content', activeTheme === 'dark' ? '#0d0c16' : '#f3efe5');
    }
  }, [activeTheme]);

  // Fetch live GitHub telemetry once on load (Edge-cached in prod, localStorage-cached locally)
  useEffect(() => {
    let active = true;
    const cached = loadCachedGitHubActivity();
    if (cached?.data && cached.isFresh) {
      setGithubLoading(false);
      return undefined;
    }

    fetchGitHubActivity(PROFILE.rightNow.githubUser)
      .then((res) => {
        if (active && res) {
          setGithubData(res);
        }
      })
      .finally(() => {
        if (active) setGithubLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setBaseTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleToggleSunsetEnabled = useCallback(() => {
    setSunsetEnabled((prevEnabled) => {
      if (prevEnabled && pastSunset) {
        setBaseTheme(activeTheme);
      }
      return !prevEnabled;
    });
  }, [activeTheme, pastSunset]);

  // Snappy smooth Lenis jump helper (immediate response, crisp 0.62s ease-out!)
  const scrollToTarget = useCallback((selector) => {
    const target = document.querySelector(selector);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.start();
      lenisRef.current.scrollTo(target, {
        offset: 0,
        duration: 0.62,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        force: true,
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    target.classList.remove('search-highlight');
    void target.offsetWidth;
    target.classList.add('search-highlight');
  }, []);

  const handleCopy = useCallback(async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  }, []);

  // 1. Lenis smooth scroll synced to GSAP ticker + ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (searchOpen || projectOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [searchOpen, projectOpen]);

  // 2. GSAP Choreographed Hero Entrance (with Headline Stall) + Scroll Choreography
  useEffect(() => {
    const root = appRef.current;
    if (!root) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        heroTl
          // 1. Architectural vertical poster gridlines glide down swiftly
          .from('.poster-gridlines__col', {
            scaleY: 0,
            duration: 0.52,
            stagger: 0.02,
            ease: 'power2.out',
          })
          // 2. Full-bleed grainy lavender horizon emerges cleanly behind the name
          .from(
            orchidLayerRef.current,
            {
              opacity: 0,
              scale: 1.05,
              duration: 0.72,
              ease: 'power3.out',
            },
            0.04
          )
          // 3. Name ("Siddharth" -> "Kaushal") appears FIRST, staggered crisply char-by-char
          .from(
            '.hero__line--first .rb-split-char, .hero__line--second .rb-split-char',
            {
              y: 42,
              opacity: 0,
              rotateX: -28,
              duration: 0.5,
              stagger: 0.02,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
            0.1
          )
          // 4. Brief stagger beat after the name lands, then "developer." (cycling role) rolls in
          .from(
            '.hero__line--accent .rb-split-char',
            {
              y: 38,
              opacity: 0,
              rotateX: -32,
              duration: 0.48,
              stagger: 0.022,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            },
            0.76
          )
          .fromTo(
            '.orchid-blur-word__smear',
            { opacity: 0, scaleX: 0.86 },
            {
              opacity: 0.94,
              scaleX: 1.24,
              duration: 0.44,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            0.84
          )
          // 5. Then the rest of the hero (meta, nav controls, music card, CTA, socials) staggers in
          .from(
            '[data-hero-after-stall]',
            {
              y: 14,
              opacity: 0,
              duration: 0.46,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            1.24
          );

        // 3D Scroll Parallax on Hero layers
        if (heroRef.current && orchidLayerRef.current && headlineLayerRef.current) {
          gsap.to(orchidLayerRef.current, {
            yPercent: 16,
            scale: 1.07,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to(headlineLayerRef.current, {
            yPercent: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        // Staggered Watermelon UI section headers
        gsap.utils.toArray('[data-scroll-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        });

        // Floating project cards calm upward reveal — never hides cards already in/past view
        const projGrid = root.querySelector('.proj-float-grid');
        const projCards = root.querySelectorAll('.proj-float-card');
        if (projGrid && projCards.length) {
          const gridRect = projGrid.getBoundingClientRect();
          if (gridRect.top > window.innerHeight * 0.96) {
            gsap.set(projCards, { y: 22, opacity: 0 });
            ScrollTrigger.create({
              trigger: projGrid,
              start: 'top 94%',
              once: true,
              onEnter: () => {
                gsap.to(projCards, {
                  y: 0,
                  opacity: 1,
                  duration: 0.62,
                  stagger: 0.075,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                });
              },
            });
          }
        }

        // Refresh ScrollTrigger positions once fonts settle so triggers never miss
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        // Ramblings editorial rows stagger
        gsap.from('.rambling-item', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.ramblings-list',
            start: 'top 85%',
            once: true,
          },
        });
      }

      // Top OKLCH scroll progress hairline
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  // 3. Hero Interactive Engine: 3D Pointer Parallax + EXACT Yash-style Kinetic Pink Letter Brush
  //    (Letters inside the circular brush snap to FULL SOLID vivid orchid pink, swell wider &
  //     chunkier, and physically part neighboring characters horizontally — then spring smoothly back!)
  useEffect(() => {
    const heroEl = heroRef.current;
    const stageEl = heroStageRef.current;
    const orchidEl = orchidLayerRef.current;
    if (!heroEl || !stageEl || !orchidEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return undefined;

    // 3D perspective quickTo setters
    gsap.set(stageEl, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
    const stageRotX = gsap.quickTo(stageEl, 'rotationX', { duration: 0.65, ease: 'power3.out' });
    const stageRotY = gsap.quickTo(stageEl, 'rotationY', { duration: 0.65, ease: 'power3.out' });
    const orchidX = gsap.quickTo(orchidEl, 'x', { duration: 0.85, ease: 'power3.out' });
    const orchidY = gsap.quickTo(orchidEl, 'y', { duration: 0.85, ease: 'power3.out' });

    const litTimers = new Map();

    // Activate a single character with clean upright lavender weight swell & gentle horizontal parting
    const igniteChar = (el, intensity) => {
      const prevTimer = litTimers.get(el);
      if (prevTimer) {
        clearTimeout(prevTimer);
        litTimers.delete(el);
      }

      const isSmall = el.dataset.brushSmall === 'true';
      el.classList.add('hero-brush-char--lit');

      gsap.to(el, {
        scaleX: 1 + intensity * (isSmall ? 0.04 : 0.075),
        scaleY: 1 + intensity * (isSmall ? 0.02 : 0.035),
        marginLeft: isSmall ? '0.008em' : `${(intensity * 0.024).toFixed(3)}em`,
        marginRight: isSmall ? '0.008em' : `${(intensity * 0.024).toFixed(3)}em`,
        y: isSmall ? -1 * intensity : -2 * intensity,
        duration: 0.16,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    // Decay smoothly after a short tactile linger so sweeping leaves a distinct pink ribbon
    const coolChar = (el) => {
      if (!el.classList.contains('hero-brush-char--lit') || litTimers.has(el)) return;

      const timer = window.setTimeout(() => {
        litTimers.delete(el);
        el.classList.remove('hero-brush-char--lit');
        gsap.to(el, {
          scaleX: 1,
          scaleY: 1,
          marginLeft: '0em',
          marginRight: '0em',
          y: 0,
          duration: 0.42,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }, 140);

      litTimers.set(el, timer);
    };

    const handleMove = (event) => {
      const rect = heroEl.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      // 3D depth parallax
      stageRotY(nx * 5.2);
      stageRotX(-ny * 4.2);
      orchidX(-nx * 24);
      orchidY(-ny * 18);

      // Circular kinetic brush across all current hero characters (including morphing role words!)
      const mx = event.clientX;
      const my = event.clientY;
      const headlineRadius = 112;
      const smallRadius = 52;
      const chars = heroEl.querySelectorAll('.hero-brush-char');

      for (let i = 0; i < chars.length; i += 1) {
        const el = chars[i];
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const dist = Math.hypot(mx - cx, my - cy);
        const radius = el.dataset.brushSmall === 'true' ? smallRadius : headlineRadius;

        if (dist < radius) {
          // Steep plateau curve so every letter inside the brush turns bold solid pink & expands
          const raw = 1 - dist / radius;
          const intensity = Math.min(1, 0.45 + raw * 0.85);
          igniteChar(el, intensity);
        } else {
          coolChar(el);
        }
      }
    };

    const handleLeave = () => {
      stageRotX(0);
      stageRotY(0);
      orchidX(0);
      orchidY(0);
      heroEl.querySelectorAll('.hero-brush-char').forEach(coolChar);
    };

    heroEl.addEventListener('pointermove', handleMove);
    heroEl.addEventListener('pointerleave', handleLeave);
    return () => {
      heroEl.removeEventListener('pointermove', handleMove);
      heroEl.removeEventListener('pointerleave', handleLeave);
      litTimers.forEach((t) => clearTimeout(t));
      litTimers.clear();
    };
  }, []);

  // Track whether user scrolled past the top of the hero so floating header gets a soft readable scrim
  useEffect(() => {
    const syncScrolled = () => {
      setIsScrolled(window.scrollY > 96);
    };
    syncScrolled();
    window.addEventListener('scroll', syncScrolled, { passive: true });
    return () => window.removeEventListener('scroll', syncScrolled);
  }, []);

  // 4. Global Keyboard Shortcuts for Side-Push Serif Search Drawer (Cmd+K, Ctrl+K, `/`)
  useEffect(() => {
    if (projectOpen) return undefined;

    const handleGlobalKey = (event) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (!isTyping && event.key === '/') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [projectOpen]);

  return (
    <div ref={appRef} className="app-viewport">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {/* Fixed viewport layers stay outside .page-push-shell so position: fixed works natively everywhere! */}
      <div className="poster-gridlines" aria-hidden="true">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="poster-gridlines__col" />
        ))}
      </div>

      {/* Subtle archival film grain overlay */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Top OKLCH scroll progress hairline */}
      <div className="scroll-progress" aria-hidden="true">
        <div ref={progressBarRef} className="scroll-progress__fill" />
      </div>

      {/* NO TOP BAR ON HERO: Pure floating corner controls with soft gradient scrim only once scrolled */}
      <header
        className={`floating-corners ${isScrolled ? 'floating-corners--scrolled' : ''} ${searchOpen || projectOpen ? 'floating-corners--hidden' : ''}`}
        aria-label="Site controls"
      >
        <a
          href="#hero"
          className="floating-brand"
          data-hero-after-stall
          onClick={(event) => {
            event.preventDefault();
            scrollToTarget('#hero');
          }}
        >
          Siddharth Kaushal
        </a>

        <div className="floating-actions" data-hero-after-stall>
          {/* Aesthetic Rounded Apple Music "Last Played" + Spinning Cover-Art Vinyl Card */}
          <AppleMusicVinylCard onTrackChange={setLiveTrack} />

          {/* Sun / Moon Theme Toggle Button (with blurred icon swap) */}
          <button
            type="button"
            className="floating-icon-btn"
            onClick={handleToggleTheme}
            aria-pressed={activeTheme === 'dark'}
            aria-label={`Switch to ${activeTheme === 'light' ? 'dark' : 'light'} mode`}
            title={`Theme: ${activeTheme} (click to toggle, or scroll through sunset)`}
          >
            <BlurIconSwap
              showSecond={activeTheme === 'dark'}
              first={<DooSun size={19} />}
              second={<DooMoon size={19} />}
              size={19}
            />
          </button>

          {/* Small Aesthetic Search Icon at far right (triggers Side-Push Serif Drawer) */}
          <button
            type="button"
            className="floating-icon-btn floating-icon-btn--search"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-expanded={searchOpen}
            aria-label="Open search drawer"
            title="Search & navigate (⌘K)"
          >
            <BlurIconSwap
              showSecond={searchOpen}
              first={<DooSearch size={18} />}
              second={<DooClose size={18} />}
              size={18}
            />
          </button>
        </div>
      </header>

      {/* Main page shell pushed smoothly left during the VADO "side push" animation */}
      <div ref={pageShellRef} className="page-push-shell">
        <main id="main-content">
          {/* ================= HERO SECTION (100dvh · Full-Bleed Top Lavender · Periwinkle Hover Brush · 3D Parallax) ================= */}
          <section id="hero" ref={heroRef} className="hero" aria-labelledby="hero-heading">
            {/* Option #03: Full-bleed Sundog Grainy Lavender Horizon reaching all the way to y = 0 */}
            <div ref={orchidLayerRef} className="hero__orchid-stage" aria-hidden="true">
              <HeroGrainyHorizon />
            </div>

            <div ref={heroStageRef} className="wrap hero__stage">
              {/* Editorial top micro-annotations */}
              <div className="hero__meta-row">
                <div className="hero__right-meta" data-hero-after-stall>
                  {PROFILE.metaLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                  <span className="hero__dash" aria-hidden="true" />
                </div>
              </div>

              {/* Massive Asymmetric Poster Headline with 2D Circular Pink Brush Hover + Headline Stall */}
              <div ref={headlineLayerRef} className="hero__headline-wrap">
                <h1 id="hero-heading" className="hero__title">
                  <span className="hero__line hero__line--first">
                    <SplitText
                      text={PROFILE.firstName}
                      itemClassName="rb-split-char hero-brush-char"
                    />
                  </span>
                  <span className="hero__line hero__line--second">
                    <SplitText
                      text={PROFILE.lastName}
                      itemClassName="rb-split-char hero-brush-char"
                    />
                  </span>
                  <span className="hero__line hero__line--accent">
                    <MorphingRoleWord />
                  </span>
                </h1>
              </div>

              {/* Bottom editorial row: circular CTA + borderless LinkedIn/Instagram DooIcons */}
              <div className="hero__footer-bar">
                <div className="hero__bio-col" data-hero-after-stall>
                  <Magnet strength={0.24}>
                    <a
                      href="#built"
                      className="poster-cta"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToTarget('#built');
                      }}
                    >
                      <span className="poster-cta__circle" aria-hidden="true">
                        <DooArrowUpRight size={17} />
                      </span>
                      <span>Explore what I&apos;ve built</span>
                    </a>
                  </Magnet>
                </div>

                <div className="hero__socials" data-hero-after-stall>
                  <Magnet strength={0.22}>
                    <a
                      href={PROFILE.socials.github.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link"
                      aria-label="Siddharth Kaushal on GitHub"
                    >
                      <DooGitHub size={20} />
                      <span>GitHub</span>
                      <DooArrowUpRight size={14} />
                    </a>
                  </Magnet>

                  <Magnet strength={0.22}>
                    <a
                      href={PROFILE.socials.linkedin.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link"
                      aria-label="Siddharth Kaushal on LinkedIn"
                    >
                      <DooLinkedIn size={20} />
                      <span>LinkedIn</span>
                      <DooArrowUpRight size={14} />
                    </a>
                  </Magnet>

                  <Magnet strength={0.22}>
                    <a
                      href={PROFILE.socials.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link"
                      aria-label="Siddharth Kaushal on Instagram"
                    >
                      <DooInstagram size={20} />
                      <span>Instagram</span>
                      <DooArrowUpRight size={14} />
                    </a>
                  </Magnet>
                </div>
              </div>
            </div>
          </section>

          {/* ================= SECTION: ABOUT ME (Free-Flowing Interactive ASCII Art) ================= */}
          <section
            id="interests"
            className="section section--hairline-top interests-section"
            aria-labelledby="interests-heading"
          >
            <div className="wrap">
              <div className="section__header" data-scroll-reveal>
                <div>
                  <div className="section__kicker">01 · About</div>
                  <h2 id="interests-heading" className="section__title">
                    About <em>me</em>
                  </h2>
                </div>
              </div>

              <div data-scroll-reveal>
                <AsciiInterests ref={interestsRef} theme={activeTheme} />
              </div>

              <div data-scroll-reveal>
                <RightNowStrip liveTrack={liveTrack} githubData={githubData} />
              </div>
            </div>
          </section>

          {/* ================= SECTION: WHAT I'VE BUILT (Floating Cards -> Full-Page Zoom) ================= */}
          <section
            id="built"
            className="section section--hairline-top"
            aria-labelledby="built-heading"
          >
            <div className="wrap">
              <div className="section__header" data-scroll-reveal>
                <div>
                  <div className="section__kicker">02 · Projects</div>
                  <h2 id="built-heading" className="section__title">
                    What I&apos;ve <em>built</em>
                  </h2>
                </div>
              </div>

              <ClickSpark sparkColor="#8b8bf4" sparkCount={8} sparkRadius={28}>
                <FloatingProjectShowcase
                  projects={PROJECTS}
                  onProjectOpenChange={setProjectOpen}
                  onAskClick={scrollToTarget}
                />
              </ClickSpark>

              <div data-scroll-reveal>
                <GitHubPulseStrip data={githubData} loading={githubLoading} />
              </div>
            </div>
          </section>

          {/* ================= SUNSET SCROLL HORIZON ================= */}
          <SunsetHorizon
            theme={activeTheme}
            baseTheme={baseTheme}
            sunsetEnabled={sunsetEnabled}
            pastSunset={pastSunset}
            onCrossSunset={setPastSunset}
            onToggleSunsetEnabled={handleToggleSunsetEnabled}
          />

          {/* ================= SECTION: SOME OF MY RAMBLINGS ================= */}
          <section id="ramblings" className="section" aria-labelledby="ramblings-heading">
            <div className="wrap">
              <div className="section__header" data-scroll-reveal>
                <div>
                  <div className="section__kicker">03 · Notebook</div>
                  <h2 id="ramblings-heading" className="section__title">
                    Some of my <em>ramblings</em>
                  </h2>
                </div>
              </div>

              <div className="ramblings-list">
                {RAMBLINGS.map((note) => {
                  const isOpen = openRamblingId === note.id;
                  return (
                    <article key={note.id} id={note.id} className="rambling-item">
                      <button
                        type="button"
                        className="rambling-trigger"
                        aria-expanded={isOpen}
                        aria-controls={`${note.id}-panel`}
                        onClick={() => setOpenRamblingId(isOpen ? null : note.id)}
                      >
                        <span className="rambling-trigger__index">{note.index}</span>
                        <div>
                          <h3 className="rambling-trigger__title">{note.title}</h3>
                          <p className="rambling-trigger__excerpt">{note.excerpt}</p>
                        </div>
                        <span className="rambling-trigger__meta">
                          <span>
                            {note.date} · {note.readTime}
                          </span>
                          <BlurIconSwap
                            showSecond={isOpen}
                            first={<DooChevronDown size={17} />}
                            second={<DooClose size={16} />}
                            size={17}
                          />
                        </span>
                      </button>

                      <div
                        id={`${note.id}-panel`}
                        className={`rambling-panel ${isOpen ? 'rambling-panel--open' : ''}`}
                      >
                        <div className="rambling-panel__inner">
                          <p className="rambling-panel__content">
                            {isOpen ? (
                              <BlurText text={note.body} triggerKey={`${note.id}-open`} />
                            ) : (
                              note.body
                            )}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div data-scroll-reveal>
                <Suspense fallback={<div className="spidey-shrine" aria-hidden="true" />}>
                  <SpiderManSculpture theme={activeTheme} />
                </Suspense>
              </div>
            </div>
          </section>

          {/* ================= SECTION: CONTACT ================= */}
          <section
            id="contact"
            className="section section--hairline-top contact-section"
            aria-labelledby="contact-heading"
          >
            <div className="wrap">
              <div className="section__header" data-scroll-reveal>
                <div>
                  <div className="section__kicker">04 · Say hello</div>
                  <h2 id="contact-heading" className="section__title">
                    Contact <em>me</em>
                  </h2>
                </div>
                <p className="section__desc">
                  Always up for talking about CSE coursework, weird literature, or building
                  new projects together.
                </p>
              </div>

              {/* Borderless scroll-drawn "you ──> me  one message away" artwork */}
              <ContactBridge />

              {/* Clean hairline-divided Contact rows */}
              <div className="contact-grid">
                <div className="contact-row">
                  <div className="contact-row__left">
                    <span className="contact-row__icon">
                      <DooMail size={21} />
                    </span>
                    <div className="contact-row__text">
                      <span className="contact-row__label">Email</span>
                      <a href={`mailto:${PROFILE.email}`} className="contact-row__value">
                        {PROFILE.email}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => handleCopy('email', PROFILE.email)}
                    aria-label={copiedKey === 'email' ? 'Email copied' : 'Copy email address'}
                    title="Copy email"
                  >
                    <BlurIconSwap
                      showSecond={copiedKey === 'email'}
                      first={<DooCopy size={18} />}
                      second={<DooCheck size={18} />}
                      size={18}
                    />
                  </button>
                </div>

                <div className="contact-row">
                  <div className="contact-row__left">
                    <span className="contact-row__icon">
                      <DooPhone size={21} />
                    </span>
                    <div className="contact-row__text">
                      <span className="contact-row__label">
                        Phone {PROFILE.phoneIsPlaceholder ? '(Placeholder)' : ''}
                      </span>
                      <a href={`tel:${PROFILE.phoneHref}`} className="contact-row__value">
                        {PROFILE.phoneDisplay}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => handleCopy('phone', PROFILE.phoneDisplay)}
                    aria-label={copiedKey === 'phone' ? 'Phone copied' : 'Copy phone number'}
                    title="Copy phone"
                  >
                    <BlurIconSwap
                      showSecond={copiedKey === 'phone'}
                      first={<DooCopy size={18} />}
                      second={<DooCheck size={18} />}
                      size={18}
                    />
                  </button>
                </div>

                <div className="contact-row">
                  <div className="contact-row__left">
                    <span className="contact-row__icon">
                      <DooGitHub size={21} />
                    </span>
                    <div className="contact-row__text">
                      <span className="contact-row__label">GitHub</span>
                      <a
                        href={PROFILE.socials.github.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row__value"
                      >
                        {PROFILE.socials.github.handle}
                      </a>
                    </div>
                  </div>
                  <a
                    href={PROFILE.socials.github.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-btn"
                    aria-label="Open GitHub profile"
                  >
                    <DooArrowUpRight size={18} />
                  </a>
                </div>

                <div className="contact-row">
                  <div className="contact-row__left">
                    <span className="contact-row__icon">
                      <DooLinkedIn size={21} />
                    </span>
                    <div className="contact-row__text">
                      <span className="contact-row__label">LinkedIn</span>
                      <a
                        href={PROFILE.socials.linkedin.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row__value"
                      >
                        {PROFILE.socials.linkedin.handle}
                      </a>
                    </div>
                  </div>
                  <a
                    href={PROFILE.socials.linkedin.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-btn"
                    aria-label="Open LinkedIn profile"
                  >
                    <DooArrowUpRight size={18} />
                  </a>
                </div>

                <div className="contact-row">
                  <div className="contact-row__left">
                    <span className="contact-row__icon">
                      <DooInstagram size={21} />
                    </span>
                    <div className="contact-row__text">
                      <span className="contact-row__label">Instagram</span>
                      <a
                        href={PROFILE.socials.instagram.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-row__value"
                      >
                        {PROFILE.socials.instagram.handle}
                      </a>
                    </div>
                  </div>
                  <a
                    href={PROFILE.socials.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-btn"
                    aria-label="Open Instagram profile"
                  >
                    <DooArrowUpRight size={18} />
                  </a>
                </div>
              </div>

              <footer className="site-footer">
                <span>
                  © {new Date().getFullYear()} {PROFILE.name}
                </span>
                <div className="site-footer__links">
                  {SECTIONS.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="site-footer__link"
                      onClick={(event) => {
                        event.preventDefault();
                        scrollToTarget(`#${sec.id}`);
                      }}
                    >
                      {sec.title}
                    </a>
                  ))}
                </div>
              </footer>
            </div>
          </section>
        </main>
      </div>

      {/* VADO "4. side push" Editorial Crimson Pro Serif Search Drawer */}
      <SerifSearchDrawer
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={scrollToTarget}
        onSelectRambling={(id) => setOpenRamblingId(id)}
        onToggleTheme={handleToggleTheme}
        onSelectInterest={(key) => interestsRef.current?.morphTo(key)}
        theme={activeTheme}
        pageShellRef={pageShellRef}
      />
    </div>
  );
}
