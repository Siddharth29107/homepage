import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { DooArrowUpRight, DooClose, DooGitHub } from '../DooIcons';

let cachedFilmGrainUrl = null;

/**
 * Generates a fine 160x160 monochrome photographic film-grain PNG tile on <canvas>.
 * Calibrated for silky, tactile Sundog-style editorial grain without harsh TV-static noise.
 */
function getFilmGrainDataUrl() {
  if (cachedFilmGrainUrl || typeof document === 'undefined') {
    return cachedFilmGrainUrl || '';
  }

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  // Deterministic LCG PRNG with smooth triangular distribution (finer, creamier analog grain)
  let seed = 9421337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const u1 = (seed & 0xffff) / 65535;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const u2 = (seed & 0xffff) / 65535;
    const n = u1 + u2 - 1; // -1..1 triangular distribution
    const v = Math.max(0, Math.min(255, Math.round(128 + n * 124)));
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  cachedFilmGrainUrl = canvas.toDataURL('image/png');
  return cachedFilmGrainUrl;
}

function getHorizonVars(project, extra = {}) {
  const h = project.horizon || {};
  return {
    '--card-surface': project.surface,
    '--card-accent': project.accent,
    '--sky-top': h.skyTop || '#07142c',
    '--sky-mid': h.skyMid || '#132d59',
    '--haze': h.haze || '#6f8fb0',
    '--glow': h.glow || '#de955b',
    '--base': h.base || '#9f5d34',
    '--bloom-a': h.bloomA || 'rgba(154, 188, 224, 0.52)',
    '--bloom-b': h.bloomB || 'rgba(238, 168, 106, 0.82)',
    ...extra,
  };
}

/** Minimal geometric top-left monogram echoing the reference card corner glyph */
function CardMonogram() {
  return (
    <svg
      className="proj-card__monogram"
      width="22"
      height="13"
      viewBox="0 0 24 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1.5 11.5h7.2c1.7 0 2.8-.9 2.8-2.3 0-1.3-.9-2.1-2.6-2.3l-3.4-.4c-1.5-.2-2.2-.9-2.2-1.9 0-1.2 1-2.1 2.7-2.1h6.8"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
      <path
        d="M15.8 2.2v9.6M16.2 7.1l5.6-4.7M17.8 5.9l4.4 5.9"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Sundog-inspired atmospheric horizon gradient with refined, toned-down dual-pass film grain */
function GrainyHorizonBackdrop({ grainUrl, variant = 'card' }) {
  const grainStyle = grainUrl
    ? { backgroundImage: `url(${grainUrl})` }
    : undefined;

  return (
    <div className={`proj-horizon-bg proj-horizon-bg--${variant}`} aria-hidden="true">
      <span className="proj-horizon-sky" />
      <span className="proj-horizon-bloom proj-horizon-bloom--haze" />
      <span className="proj-horizon-bloom proj-horizon-bloom--glow" />
      <span className="proj-horizon-veil" />
      <span className="proj-horizon-grain proj-horizon-grain--primary" style={grainStyle} />
      <span className="proj-horizon-grain proj-horizon-grain--dark-sky" style={grainStyle} />
    </div>
  );
}

/** Exact minimal card face matching Image 2 (monogram top-left, optional LIVE pill top-right, 2-line caption bottom-left, vertical title right) */
function SlabCardFace({ project, headingTag = 'h3' }) {
  const TitleTag = headingTag;
  return (
    <div className="proj-slab__content">
      <div className="proj-slab__top">
        <CardMonogram />
        {project.isLive && (
          <span className="proj-slab__live-badge">
            <span className="proj-card__dot" aria-hidden="true" />
            <span>LIVE</span>
          </span>
        )}
      </div>

      <div className="proj-slab__bottom">
        <div className="proj-slab__caption">
          <span className="proj-slab__caption-line1">{project.captionTop}</span>
          <span className="proj-slab__caption-line2">{project.captionBottom}</span>
        </div>

        <TitleTag className="proj-slab__vertical-title">{project.shortTitle}</TitleTag>
      </div>
    </div>
  );
}

/**
 * FloatingProjectShowcase
 * - 4 tall narrow architectural floating slabs matching realevate.agency's exact shape & text format
 * - Alpha borders + toned-down Sundog-style grainy atmospheric horizon gradients (zero .jpg images)
 * - Glitch-free, StrictMode-safe single-stage GSAP FLIP zoom into each project's full-screen page
 */
export function FloatingProjectShowcase({
  projects,
  onProjectOpenChange,
  onAskClick,
}) {
  const [activeId, setActiveId] = useState(null);
  const [originRect, setOriginRect] = useState(null);
  const [isClosing, setIsClosing] = useState(false);

  const grainUrl = useMemo(() => getFilmGrainDataUrl(), []);

  const triggerRefs = useRef(new Map());
  const stageRef = useRef(null);
  const backdropRef = useRef(null);
  const cloneRef = useRef(null);
  const fullpageRef = useRef(null);
  const pageVeilRef = useRef(null);
  const animatingRef = useRef(false);
  const hasZoomedInRef = useRef(false);
  const pendingScrollTargetRef = useRef(null);

  const activeIndex = projects.findIndex((p) => p.id === activeId);
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;
  const nextProject =
    activeIndex >= 0 ? projects[(activeIndex + 1) % projects.length] : null;

  const setTriggerRef = useCallback((id) => (node) => {
    if (node) triggerRefs.current.set(id, node);
    else triggerRefs.current.delete(id);
  }, []);

  const handleCardPointerMove = useCallback((event) => {
    if (activeId || window.matchMedia('(pointer: coarse)').matches) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-ny * 4).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(nx * 5).toFixed(2)}deg`);
  }, [activeId]);

  const handleCardPointerLeave = useCallback((event) => {
    const card = event.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  }, []);

  // Capture exact live visual bounding rect of the clicked trigger & open fullscreen FLIP zoom
  const handleOpenProject = useCallback(
    (project) => {
      if (animatingRef.current || activeId) return;
      const triggerEl = triggerRefs.current.get(project.id);
      if (!triggerEl) return;

      // Measure BEFORE resetting transforms so the zoom starts from the EXACT visual pixel rect!
      const rect = triggerEl.getBoundingClientRect();
      animatingRef.current = true;
      setOriginRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
      setActiveId(project.id);
      onProjectOpenChange?.(true);
    },
    [activeId, onProjectOpenChange]
  );

  // Smooth single-stage reverse zoom right back into the exact floating slab slot
  const handleCloseProject = useCallback(
    (scrollTargetAfter = null) => {
      if (animatingRef.current || !activeProject) return;
      animatingRef.current = true;
      setIsClosing(true);
      pendingScrollTargetRef.current = scrollTargetAfter;

      const stage = stageRef.current;
      const backdrop = backdropRef.current;
      const clone = cloneRef.current;
      const fullpage = fullpageRef.current;
      const pageVeil = pageVeilRef.current;
      const targetTriggerEl = triggerRefs.current.get(activeProject.id);

      const prefersReduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      const finishClose = () => {
        setActiveId(null);
        setOriginRect(null);
        setIsClosing(false);
        hasZoomedInRef.current = false;
        animatingRef.current = false;
        onProjectOpenChange?.(false);

        const nextTarget = pendingScrollTargetRef.current;
        pendingScrollTargetRef.current = null;
        if (nextTarget && onAskClick) {
          window.setTimeout(() => onAskClick(nextTarget), 80);
        }
      };

      if (prefersReduced || !stage || !targetTriggerEl) {
        finishClose();
        return;
      }

      // Measure resting slot box cleanly (levitation & hover lift are paused while zooming)
      const destRect = targetTriggerEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      gsap.set(stage, {
        top: 0,
        left: 0,
        width: vw,
        height: vh,
        borderRadius: 0,
      });

      const tl = gsap.timeline({ onComplete: finishClose });

      // 1. Swiftly fade fullpage out and hide before shrinking so zero text reflow occurs
      if (fullpage) {
        tl.to(
          fullpage,
          {
            opacity: 0,
            y: 14,
            duration: 0.18,
            ease: 'power2.in',
            onComplete: () => {
              gsap.set(fullpage, { visibility: 'hidden', pointerEvents: 'none' });
            },
          },
          0
        );
      }

      if (pageVeil) {
        tl.to(pageVeil, { opacity: 0, duration: 0.34, ease: 'power2.out' }, 0.08);
      }

      // 2. Smoothly contract single stage from fullscreen back into exact slab box
      tl.to(
        stage,
        {
          top: destRect.top,
          left: destRect.left,
          width: destRect.width,
          height: destRect.height,
          borderRadius: 3,
          duration: 0.56,
          ease: 'expo.inOut',
        },
        0.1
      );

      // 3. Re-fade the minimal card face (monogram + caption + vertical title) as slab lands
      if (clone) {
        tl.fromTo(
          clone,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          0.34
        );
      }

      if (backdrop) {
        tl.to(backdrop, { opacity: 0, duration: 0.38, ease: 'power2.out' }, 0.2);
      }
    },
    [activeProject, onAskClick, onProjectOpenChange]
  );

  // Switch seamlessly to the next project right inside the fullscreen page
  const handleSwitchProject = useCallback(
    (targetProject) => {
      if (animatingRef.current || !targetProject || targetProject.id === activeId) {
        return;
      }
      const fullpage = fullpageRef.current;
      if (!fullpage) {
        setActiveId(targetProject.id);
        return;
      }

      animatingRef.current = true;
      gsap.to(fullpage, {
        opacity: 0,
        y: -14,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => {
          setActiveId(targetProject.id);
          if (fullpageRef.current) fullpageRef.current.scrollTop = 0;

          requestAnimationFrame(() => {
            const nextEl = fullpageRef.current;
            if (!nextEl) {
              animatingRef.current = false;
              return;
            }
            const items = nextEl.querySelectorAll('[data-proj-reveal]');
            gsap.set(nextEl, {
              opacity: 1,
              y: 0,
              visibility: 'visible',
              pointerEvents: 'auto',
            });
            gsap.fromTo(
              items,
              { y: 20, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.46,
                stagger: 0.04,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                onComplete: () => {
                  animatingRef.current = false;
                },
              }
            );
          });
        },
      });
    },
    [activeId]
  );

  // StrictMode-safe opening FLIP zoom (single continuous stage, zero jumping/reflow!)
  useLayoutEffect(() => {
    if (!activeId || !originRect || isClosing || hasZoomedInRef.current) return undefined;
    hasZoomedInRef.current = true;

    const stage = stageRef.current;
    const backdrop = backdropRef.current;
    const clone = cloneRef.current;
    const fullpage = fullpageRef.current;
    const pageVeil = pageVeilRef.current;
    if (!stage) return undefined;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReduced) {
      gsap.set(stage, {
        top: 0,
        left: 0,
        width: '100vw',
        height: '100dvh',
        borderRadius: 0,
      });
      if (backdrop) gsap.set(backdrop, { opacity: 1 });
      if (pageVeil) gsap.set(pageVeil, { opacity: 1 });
      if (clone) gsap.set(clone, { opacity: 0 });
      if (fullpage) {
        gsap.set(fullpage, {
          opacity: 1,
          y: 0,
          visibility: 'visible',
          pointerEvents: 'auto',
        });
      }
      animatingRef.current = false;
      return undefined;
    }

    let completed = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Frame 0: lock stage strictly at clicked slab rect & keep fullpage hidden at full 100vw width
    gsap.set(stage, {
      top: originRect.top,
      left: originRect.left,
      width: originRect.width,
      height: originRect.height,
      borderRadius: 3,
    });
    if (backdrop) gsap.set(backdrop, { opacity: 0 });
    if (pageVeil) gsap.set(pageVeil, { opacity: 0 });
    if (clone) gsap.set(clone, { opacity: 1, y: 0 });
    if (fullpage) {
      fullpage.scrollTop = 0;
      gsap.set(fullpage, {
        opacity: 0,
        y: 0,
        visibility: 'hidden',
        pointerEvents: 'none',
      });
    }

    const revealEls = fullpage?.querySelectorAll('[data-proj-reveal]') ?? [];

    const tl = gsap.timeline({
      onComplete: () => {
        completed = true;
        gsap.set(stage, {
          top: 0,
          left: 0,
          width: '100vw',
          height: '100dvh',
          borderRadius: 0,
        });
        animatingRef.current = false;
      },
    });

    if (backdrop) {
      tl.to(backdrop, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0);
    }

    // 1. Fade out card face text cleanly while single grainy horizon box expands
    if (clone) {
      tl.to(clone, { opacity: 0, y: -14, duration: 0.24, ease: 'power2.in' }, 0.04);
    }

    // 2. Smooth expo FLIP zoom from exact slab box -> full 100vw x 100dvh viewport
    tl.to(
      stage,
      {
        top: 0,
        left: 0,
        width: vw,
        height: vh,
        borderRadius: 0,
        duration: 0.64,
        ease: 'expo.inOut',
      },
      0
    );

    // 3. Softly deepen atmospheric contrast veil as fullpage is about to appear
    if (pageVeil) {
      tl.to(pageVeil, { opacity: 1, duration: 0.36, ease: 'power2.out' }, 0.32);
    }

    // 4. Reveal full-width project page only once the box is nearly fullscreen (zero reflow!)
    if (fullpage) {
      tl.set(fullpage, { visibility: 'visible', pointerEvents: 'auto' }, 0.48);
      tl.to(fullpage, { opacity: 1, duration: 0.28, ease: 'power2.out' }, 0.48);
    }

    if (revealEls.length) {
      tl.fromTo(
        revealEls,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.5
      );
    }

    return () => {
      tl.kill();
      // Critical for React 19 StrictMode: allow re-run if cleaned up before completion
      if (!completed) {
        hasZoomedInRef.current = false;
      }
    };
  }, [activeId, originRect, isClosing]);

  // Escape key closes fullscreen project page cleanly (Lenis handles scroll locking without scrollbar shift)
  useEffect(() => {
    if (!activeProject) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleCloseProject();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject, handleCloseProject]);

  return (
    <>
      {/* 4 TALL FLOATING ARCHITECTURAL SLABS (EXACT IMAGE-2 SHAPE & TEXT FORMAT + REFINED SUNDOG GRAIN) */}
      <div
        className={`proj-float-grid ${activeId ? 'proj-float-grid--zooming' : ''}`}
        role="list"
      >
        {projects.map((project, idx) => {
          const isActiveCard = activeId === project.id;
          return (
            <article
              key={project.id}
              id={project.id}
              role="listitem"
              className={`proj-float-card ${isActiveCard ? 'proj-float-card--active' : ''}`}
              style={getHorizonVars(project, { '--float-delay': `${idx * 0.42}s` })}
              onPointerMove={handleCardPointerMove}
              onPointerLeave={handleCardPointerLeave}
            >
              <div className="proj-float-lift">
                <button
                  ref={setTriggerRef(project.id)}
                  type="button"
                  className="proj-card__trigger"
                  onClick={() => handleOpenProject(project)}
                  aria-label={`Open full project page for ${project.title}`}
                >
                  <GrainyHorizonBackdrop grainUrl={grainUrl} variant="card" />
                  <SlabCardFace project={project} headingTag="h3" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* SINGLE-STAGE FULL-SCREEN PROJECT PAGE PORTAL (ZERO DOUBLE WINDOWS, ZERO REFLOW) */}
      {activeProject &&
        originRect &&
        createPortal(
          <div
            className="proj-zoom-root"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProject.title} — Project Page`}
          >
            <div
              ref={backdropRef}
              className="proj-zoom-backdrop"
              aria-hidden="true"
              onWheel={(event) => event.preventDefault()}
            />

            <div
              ref={stageRef}
              className="proj-zoom-stage"
              style={getHorizonVars(activeProject, {
                top: `${originRect.top}px`,
                left: `${originRect.left}px`,
                width: `${originRect.width}px`,
                height: `${originRect.height}px`,
                borderRadius: '3px',
                backgroundColor: activeProject.surface,
              })}
            >
              {/* ONE single shared grainy horizon backdrop clipped natively inside the stage */}
              <GrainyHorizonBackdrop grainUrl={grainUrl} variant="stage" />
              <div ref={pageVeilRef} className="proj-stage-page-veil" aria-hidden="true" />

              {/* Lightweight card-face text overlay that fades out on zoom-in and back on zoom-out */}
              <div ref={cloneRef} className="proj-zoom-card-clone" aria-hidden="true">
                <SlabCardFace project={activeProject} headingTag="div" />
              </div>

              {/* Dedicated Full-Screen Project Page (fixed 100vw width prevents mid-zoom reflow!) */}
              <div
                ref={fullpageRef}
                className="proj-fullpage"
                data-lenis-prevent
              >
                {/* Sticky Navigation Bar */}
                <header className="proj-fullpage__nav" data-proj-reveal>
                  <button
                    type="button"
                    className="proj-fullpage__back"
                    onClick={() => handleCloseProject()}
                  >
                    <span className="proj-fullpage__back-arrow" aria-hidden="true">
                      ←
                    </span>
                    <span>Back to portfolio</span>
                  </button>

                  <span className="proj-fullpage__crumb">
                    PROJECT {activeProject.index} / 0{projects.length}
                  </span>

                  <button
                    type="button"
                    className="proj-fullpage__close-icon"
                    onClick={() => handleCloseProject()}
                    aria-label="Close project page"
                    title="Close (Esc)"
                  >
                    <DooClose size={18} />
                  </button>
                </header>

                {/* Full-Page Editorial Case Study Content */}
                <div className="proj-fullpage__inner">
                  <div className="proj-fullpage__hero">
                    <div className="proj-fullpage__eyebrow" data-proj-reveal>
                      <span className="proj-card__dot" aria-hidden="true" />
                      <span>{activeProject.status}</span>
                      <span className="proj-fullpage__sep" aria-hidden="true">
                        ·
                      </span>
                      <span>{activeProject.category}</span>
                    </div>

                    <h2 className="proj-fullpage__title" data-proj-reveal>
                      {activeProject.shortTitle}
                      <span className="proj-fullpage__title-sub">
                        {activeProject.title.replace(
                          `${activeProject.shortTitle} — `,
                          ''
                        )}
                      </span>
                    </h2>

                    <p className="proj-fullpage__lead" data-proj-reveal>
                      {activeProject.summary}
                    </p>

                    {(activeProject.liveUrl || activeProject.repoUrl) && (
                      <div className="proj-fullpage__hero-actions" data-proj-reveal>
                        {activeProject.liveUrl && (
                          <a
                            href={activeProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="proj-fullpage__btn proj-fullpage__btn--primary"
                          >
                            <span>Live build</span>
                            <DooArrowUpRight size={15} />
                          </a>
                        )}
                        {activeProject.repoUrl && (
                          <a
                            href={activeProject.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="proj-fullpage__btn"
                          >
                            <DooGitHub size={16} />
                            <span>Source on GitHub</span>
                            <DooArrowUpRight size={15} />
                          </a>
                        )}
                      </div>
                    )}

                    <dl className="proj-fullpage__specs" data-proj-reveal>
                      <div>
                        <dt>Role</dt>
                        <dd>{activeProject.role}</dd>
                      </div>
                      <div>
                        <dt>Timeline</dt>
                        <dd>{activeProject.timeline}</dd>
                      </div>
                      <div>
                        <dt>Stack</dt>
                        <dd>{activeProject.stack.join(' · ')}</dd>
                      </div>
                      <div>
                        <dt>Status</dt>
                        <dd>{activeProject.status}</dd>
                      </div>
                    </dl>
                  </div>

                  {/* Atmospheric Sundog Grainy Horizon Preview Stage */}
                  <div className="proj-fullpage__canvas-card" data-proj-reveal>
                    <GrainyHorizonBackdrop grainUrl={grainUrl} variant="showcase" />
                    <div className="proj-fullpage__canvas-overlay">
                      <div className="proj-fullpage__canvas-top">
                        <span className="proj-fullpage__canvas-index">
                          {activeProject.index}
                        </span>
                        {Array.isArray(activeProject.metrics) && activeProject.metrics.length > 0 && (
                          <div className="proj-fullpage__metrics">
                            {activeProject.metrics.map((m) => (
                              <span key={m} className="proj-fullpage__metric-pill">
                                {m}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="proj-fullpage__canvas-meta">
                        <span className="proj-fullpage__canvas-title">
                          {activeProject.shortTitle} · {activeProject.isLive ? 'Production Architecture' : 'Preview Stage'}
                        </span>
                        <span className="proj-fullpage__canvas-note">
                          {activeProject.placeholderNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Narrative & Breakdown */}
                  <div className="proj-fullpage__body" data-proj-reveal>
                    <div className="proj-fullpage__overview">
                      <span className="proj-fullpage__section-label">
                        01 · Overview
                      </span>
                      <p>{activeProject.overview}</p>
                    </div>

                    <div className="proj-fullpage__highlights">
                      <span className="proj-fullpage__section-label">
                        02 · Build Breakdown
                      </span>
                      <div className="proj-fullpage__highlight-grid">
                        {activeProject.highlights.map((item, i) => (
                          <div key={item.label} className="proj-fullpage__highlight">
                            <span className="proj-fullpage__highlight-num">
                              0{i + 1}
                            </span>
                            <h3>{item.label}</h3>
                            <p>{item.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Links + Next Project Switcher */}
                  <footer className="proj-fullpage__footer" data-proj-reveal>
                    <div className="proj-fullpage__actions">
                      {activeProject.liveUrl ? (
                        <a
                          href={activeProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="proj-fullpage__btn proj-fullpage__btn--primary"
                        >
                          <span>Visit live build</span>
                          <DooArrowUpRight size={15} />
                        </a>
                      ) : (
                        <span className="proj-fullpage__btn proj-fullpage__btn--muted">
                          Live preview coming soon
                        </span>
                      )}

                      {activeProject.repoUrl && (
                        <a
                          href={activeProject.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="proj-fullpage__btn"
                        >
                          <DooGitHub size={16} />
                          <span>View GitHub repo</span>
                          <DooArrowUpRight size={15} />
                        </a>
                      )}

                      <button
                        type="button"
                        className="proj-fullpage__btn"
                        onClick={() => handleCloseProject('#contact')}
                      >
                        <span>Ask Sid about this build</span>
                        <DooArrowUpRight size={15} />
                      </button>
                    </div>

                    {nextProject && (
                      <button
                        type="button"
                        className="proj-fullpage__next"
                        onClick={() => handleSwitchProject(nextProject)}
                      >
                        <span className="proj-fullpage__next-kicker">
                          Next project ({nextProject.index})
                        </span>
                        <span className="proj-fullpage__next-title">
                          {nextProject.shortTitle}
                          <span aria-hidden="true"> →</span>
                        </span>
                      </button>
                    )}
                  </footer>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
