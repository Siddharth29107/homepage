import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { PROFILE, PROJECTS, RAMBLINGS, SECTIONS } from '../data/portfolioData';
import { DooClose, DooSearch } from './DooIcons';

/**
 * SerifSearchDrawer — Exact recreation of the "4. side push" drawer (inversa.com / VADO.mp4):
 * - Entire page shell pushes smoothly to the left while the minimal dark/editorial panel slides in.
 * - Shows ONLY clean, large minimal headings (no subtitles, no category clutter, no row borders).
 * - Each heading rises cleanly one-by-one out of a tight overflow mask (yPercent: 115 -> 0,
 *   stagger: 0.085s), matching the exact cascade of Origin -> Team -> Partners -> Contact -> Careers.
 * - Includes a whisper-minimal search line so every section, build, rambling, and action stays searchable.
 */
export function SerifSearchDrawer({
  isOpen,
  onClose,
  onNavigate,
  onSelectRambling,
  onToggleTheme,
  onSelectInterest,
  theme,
  pageShellRef,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const dimRef = useRef(null);
  const drawerRef = useRef(null);
  const inputRef = useRef(null);

  // Core minimal 5 headings shown by default (just like Origin / Team / Partners / Contact / Careers)
  const primaryHeadings = useMemo(
    () => [
      {
        id: 'sec-hero',
        title: 'Intro',
        keywords: 'home top hero intro siddharth kaushal',
        action: () => onNavigate('#hero'),
      },
      {
        id: 'sec-interests',
        title: 'About me',
        keywords: 'about me siddharth interests ascii football music vinyl pokemon greninja movies camera hi',
        action: () => onNavigate('#interests'),
      },
      {
        id: 'sec-built',
        title: "What I've built",
        keywords: 'projects built work portfolio builds showcase cards',
        action: () => onNavigate('#built'),
      },
      {
        id: 'sec-ramblings',
        title: 'Ramblings',
        keywords: 'ramblings writing blog notes essays thoughts articles',
        action: () => onNavigate('#ramblings'),
      },
      {
        id: 'sec-contact',
        title: 'Contact me',
        keywords: 'contact me email phone github linkedin instagram reach message kaushalsiddharth36',
        action: () => onNavigate('#contact'),
      },
    ],
    [onNavigate]
  );

  // Extra searchable entries that appear cleanly as minimal headings only when the user types a query
  const searchableExtras = useMemo(() => {
    const interestItems = [
      { key: 'building', title: 'Building · GitHub Octocat', kw: 'building things github octocat code web' },
      { key: 'football', title: 'Football · Liverpool FC', kw: 'football liverpool lfc ynwa soccer' },
      { key: 'music', title: 'Music · Vinyl ASCII', kw: 'music vinyl disc record' },
      { key: 'pokemon', title: 'Pokemon · Greninja', kw: 'pokemon greninja water shuriken game' },
      { key: 'movies', title: 'Movies · Camera ASCII', kw: 'movies film camera cinema' },
    ].map((item) => ({
      id: `int-${item.key}`,
      title: item.title,
      keywords: item.kw,
      action: () => {
        onNavigate('#interests');
        onSelectInterest?.(item.key);
      },
    }));

    const projectItems = PROJECTS.map((p) => ({
      id: p.id,
      title: p.title.replace(' — Slot Reserved', ''),
      keywords: `${p.title} ${p.summary} ${p.stack.join(' ')} ${p.status} project build`,
      action: () => onNavigate(`#${p.id}`),
    }));

    const ramblingItems = RAMBLINGS.map((n) => ({
      id: n.id,
      title: n.title,
      keywords: `${n.title} ${n.excerpt} ${n.body} rambling note`,
      action: () => {
        onSelectRambling(n.id);
        onNavigate(`#${n.id}`);
      },
    }));

    const quickActions = [
      {
        id: 'act-theme',
        title: theme === 'light' ? 'Dark Mode' : 'Light Mode',
        keywords: 'dark light mode theme sunset colors toggle',
        action: () => onToggleTheme(),
      },
      {
        id: 'act-email',
        title: PROFILE.email,
        keywords: 'email mail gmail copy',
        action: () => onNavigate('#contact'),
      },
    ];

    return [...interestItems, ...projectItems, ...ramblingItems, ...quickActions];
  }, [onNavigate, onSelectInterest, onSelectRambling, onToggleTheme, theme]);

  // Empty query -> exact clean 5 primary headings; typing -> filters across everything cleanly
  const visibleHeadings = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return primaryHeadings;

    const terms = trimmed.split(/\s+/);
    const combined = [...primaryHeadings, ...searchableExtras];
    return combined.filter((item) => {
      const hay = `${item.title} ${item.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [primaryHeadings, searchableExtras, query]);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setQuery('');
      setActiveIndex(0);
    }
  }, [isOpen]);

  // Synchronized "4. side push" + EXACT masked bottom-to-top heading cascade from VADO.mp4
  useEffect(() => {
    if (!rendered) return undefined;
    const drawer = drawerRef.current;
    const dim = dimRef.current;
    const pageShell = pageShellRef?.current;
    if (!drawer) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const drawerWidth = drawer.offsetWidth || Math.min(440, window.innerWidth * 0.84);

    if (isOpen) {
      if (prefersReduced) {
        gsap.set(drawer, { x: 0 });
        if (pageShell) gsap.set(pageShell, { x: -drawerWidth });
        if (dim) gsap.set(dim, { opacity: 1 });
        return undefined;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          // preventScroll stops Chrome from jumping background scroll back to top!
          inputRef.current?.focus({ preventScroll: true });
        },
      });

      // 1. Push entire website smoothly left while gliding the right panel in lockstep
      if (pageShell) {
        tl.to(
          pageShell,
          {
            x: -drawerWidth,
            duration: 0.54,
            ease: 'expo.out',
          },
          0
        );
      }

      if (dim) {
        tl.fromTo(
          dim,
          { opacity: 0 },
          { opacity: 1, duration: 0.42, ease: 'power2.out' },
          0
        );
      }

      tl.fromTo(
        drawer,
        { x: drawerWidth },
        { x: 0, duration: 0.54, ease: 'expo.out' },
        0
      )
        // 2. Crisp VADO.mp4 masked heading cascade: pure bottom-to-top clip rise!
        .fromTo(
          drawer.querySelectorAll('.vado-heading__inner'),
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 0.48,
            stagger: 0.065,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.12
        )
        // 3. Minimal bottom links & button follow right after headings settle
        .fromTo(
          drawer.querySelectorAll('.vado-foot-reveal'),
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          0.38
        );

      return () => tl.kill();
    } else {
      const finishClose = () => {
        if (pageShell) gsap.set(pageShell, { clearProps: 'transform' });
        setRendered(false);
      };

      if (prefersReduced) {
        finishClose();
        return undefined;
      }

      // Snappy parallel close (0.32s power3.out) so navigation feels instant & silky!
      const tl = gsap.timeline({ onComplete: finishClose });

      tl.to(
        pageShell,
        {
          x: 0,
          duration: 0.34,
          ease: 'power3.out',
        },
        0
      )
        .to(
          drawer,
          {
            x: drawerWidth,
            duration: 0.34,
            ease: 'power3.out',
          },
          0
        )
        .to(dim, { opacity: 0, duration: 0.26, ease: 'power2.out' }, 0);

      return () => tl.kill();
    }
  }, [isOpen, rendered, pageShellRef]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Trigger close AND smooth navigation in PARALLEL — zero waiting for drawer unmount!
  const executeItem = (item) => {
    onClose();
    item.action();
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) =>
          visibleHeadings.length ? (prev + 1) % visibleHeadings.length : 0
        );
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          visibleHeadings.length
            ? (prev - 1 + visibleHeadings.length) % visibleHeadings.length
            : 0
        );
      } else if (event.key === 'Enter' && visibleHeadings[activeIndex]) {
        event.preventDefault();
        executeItem(visibleHeadings[activeIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, visibleHeadings, activeIndex, onClose]);

  if (!rendered) return null;

  return (
    <div
      className="side-push-layer"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation and search drawer"
    >
      {/* Dimmed pushed website area — clicking slides the page smoothly back */}
      <div ref={dimRef} className="side-push-dim" onClick={onClose} aria-hidden="true" />

      {/* Minimal VADO "4. side push" Panel */}
      <aside ref={drawerRef} className="vado-drawer" data-lenis-prevent>
        {/* Minimal top bar: whisper-clean search input + close icon */}
        <div className="vado-drawer__top">
          <div className="vado-search-bar">
            <DooSearch size={16} className="vado-search-bar__icon" />
            <input
              ref={inputRef}
              type="text"
              role="searchbox"
              autoComplete="off"
              spellCheck="false"
              className="vado-search-bar__input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search…"
              aria-label="Search sections"
            />
          </div>

          <button
            type="button"
            className="vado-close-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <DooClose size={19} />
          </button>
        </div>

        {/* Center: ONLY large minimal stacked headings (Origin / Team / Partners / Contact / Careers) */}
        <nav className="vado-nav" aria-label="Section index">
          {visibleHeadings.length === 0 ? (
            <p className="vado-empty">No matching section.</p>
          ) : (
            <ul className="vado-heading-list" role="listbox">
              {visibleHeadings.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id} role="presentation" className="vado-heading-row">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      className={`vado-heading-btn ${
                        isActive ? 'vado-heading-btn--active' : ''
                      }`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onFocus={() => setActiveIndex(idx)}
                      onClick={() => executeItem(item)}
                    >
                      <span className="vado-heading__dash" aria-hidden="true" />
                      <span className="vado-heading__mask">
                        <span className="vado-heading__inner">{item.title}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Bottom minimal social micro-links + signature orchid action pill (matching inversa.com) */}
        <div className="vado-drawer__footer">
          <div className="vado-social-stack">
            <span className="vado-heading__mask">
              <a
                href={PROFILE.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="vado-micro-link vado-foot-reveal"
              >
                GITHUB
              </a>
            </span>
            <span className="vado-heading__mask">
              <a
                href={PROFILE.socials.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="vado-micro-link vado-foot-reveal"
              >
                INSTAGRAM
              </a>
            </span>
            <span className="vado-heading__mask">
              <a
                href={PROFILE.socials.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="vado-micro-link vado-foot-reveal"
              >
                LINKEDIN
              </a>
            </span>
          </div>

          <span className="vado-heading__mask">
            <button
              type="button"
              className="vado-cta-pill vado-foot-reveal"
              onClick={() =>
                executeItem({
                  action: () => onNavigate('#contact'),
                })
              }
            >
              SAY HELLO
            </button>
          </span>
        </div>
      </aside>
    </div>
  );
}
