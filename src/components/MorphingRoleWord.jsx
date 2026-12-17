import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { SplitText } from './reactbits/SplitText';

// First text: developer. -> then designer. -> then builder.
const ROLES = ['developer.', 'designer.', 'builder.'];

/**
 * MorphingRoleWord — Staggered 3D per-character kinetic wave roll between
 * "developer.", "designer.", and "builder." synced with the #D3D3FF
 * lavender horizontal motion-blur halo.
 */
export function MorphingRoleWord() {
  const [index, setIndex] = useState(0);
  const wordRef = useRef(null);
  const hasCycledRef = useRef(false);

  // Snappy cadence: starts at 2.15s (shortly after hero lands) and cycles every 2.2s
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let intervalId = null;

    const triggerNext = () => {
      const el = wordRef.current;
      if (!el) {
        hasCycledRef.current = true;
        setIndex((i) => (i + 1) % ROLES.length);
        return;
      }

      const chars = el.querySelectorAll('.orchid-blur-word__core .rb-split-char');
      const smears = el.querySelectorAll('.orchid-blur-word__smear');

      const tl = gsap.timeline({
        onComplete: () => {
          hasCycledRef.current = true;
          setIndex((i) => (i + 1) % ROLES.length);
        },
      });

      // Sick staggered 3D upward character wave-roll out + lavender blur sweep
      tl.to(
        chars,
        {
          yPercent: -105,
          rotationX: 62,
          opacity: 0,
          filter: 'blur(6px)',
          transformPerspective: 700,
          duration: 0.28,
          stagger: 0.016,
          ease: 'power3.in',
        },
        0
      ).to(
        smears,
        {
          scaleX: 1.5,
          opacity: 0.28,
          duration: 0.30,
          ease: 'power2.in',
        },
        0
      );
    };

    const startDelay = window.setTimeout(() => {
      triggerNext();
      intervalId = window.setInterval(triggerNext, 2250);
    }, 2650);

    return () => {
      window.clearTimeout(startDelay);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, []);

  // Staggered 3D character wave-roll IN from below with blur-to-sharp snap
  useLayoutEffect(() => {
    if (!hasCycledRef.current) return;
    const el = wordRef.current;
    if (!el) return;

    const chars = el.querySelectorAll('.orchid-blur-word__core .rb-split-char');
    const smears = el.querySelectorAll('.orchid-blur-word__smear');

    gsap.fromTo(
      chars,
      {
        yPercent: 110,
        rotationX: -62,
        opacity: 0,
        filter: 'blur(8px)',
        transformPerspective: 700,
      },
      {
        yPercent: 0,
        rotationX: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.44,
        stagger: 0.018,
        ease: 'expo.out',
        clearProps: 'filter,transform,opacity',
      }
    );

    gsap.fromTo(
      smears,
      { opacity: 0.22, scaleX: 1.48 },
      {
        opacity: 0.94,
        scaleX: 1.24,
        duration: 0.46,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [index]);

  const currentRole = ROLES[index];

  return (
    <span ref={wordRef} className="orchid-blur-word" aria-live="polite">
      <span
        className="orchid-blur-word__smear orchid-blur-word__smear--wide"
        aria-hidden="true"
      >
        {currentRole}
      </span>
      <span className="orchid-blur-word__smear" aria-hidden="true">
        {currentRole}
      </span>
      <span className="orchid-blur-word__core">
        <SplitText
          key={currentRole}
          text={currentRole}
          itemClassName="rb-split-char hero-brush-char"
        />
      </span>
    </span>
  );
}
