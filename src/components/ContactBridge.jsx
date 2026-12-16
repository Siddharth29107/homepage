import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * ContactBridge — Scroll-driven recreation of the "you ──> me  one message away" artwork.
 * As the user scrolls down into the Contact section, GSAP ScrollTrigger draws the
 * orchid-cream curved SVG line smoothly from "you" toward "me".
 */
export function ContactBridge() {
  const containerRef = useRef(null);
  const pathRef = useRef(null);
  const headDotRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    const headDot = headDotRef.current;
    if (!container || !path) return undefined;

    const totalLength = path.getTotalLength();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
      if (headDot) {
        const endPt = path.getPointAtLength(totalLength);
        headDot.setAttribute('cx', endPt.x.toFixed(1));
        headDot.setAttribute('cy', endPt.y.toFixed(1));
      }
      return undefined;
    }

    // Start partially drawn (18% visible) so the visual is never blank on entry,
    // then glide all the way to "me" as the user scrolls down!
    const startRatio = 0.18;
    const state = { progress: startRatio };

    path.style.strokeDasharray = `${totalLength}`;
    path.style.strokeDashoffset = `${totalLength * (1 - startRatio)}`;

    const syncPath = () => {
      const drawn = Math.max(0.05, Math.min(1, state.progress));
      path.style.strokeDashoffset = `${totalLength * (1 - drawn)}`;
      if (headDot) {
        const pt = path.getPointAtLength(totalLength * drawn);
        headDot.setAttribute('cx', pt.x.toFixed(1));
        headDot.setAttribute('cy', pt.y.toFixed(1));
      }
    };

    syncPath();

    const ctx = gsap.context(() => {
      gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: syncPath,
        scrollTrigger: {
          trigger: container,
          start: 'top 88%',
          end: 'bottom 58%',
          scrub: 0.75,
        },
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="message-bridge"
      aria-label="You to me, one message away"
    >
      {/* Left dashed box: "you" */}
      <div className="bridge-box bridge-box--you">you</div>

      {/* Curved SVG line animated by GSAP ScrollTrigger */}
      <svg
        className="bridge-svg"
        viewBox="0 0 360 76"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bridgeOrchidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--curve-start)" />
            <stop offset="52%" stopColor="var(--curve-mid)" />
            <stop offset="100%" stopColor="var(--curve-end)" />
          </linearGradient>
        </defs>

        {/* Faint ghost guide path so the gentle arc is always readable */}
        <path
          d="M 10 38 C 92 8, 224 24, 348 44"
          stroke="var(--alpha-hairline)"
          strokeWidth="2"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />

        {/* Scroll-drawn primary orchid gradient curve */}
        <path
          ref={pathRef}
          d="M 10 38 C 92 8, 224 24, 348 44"
          stroke="url(#bridgeOrchidGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Origin anchor dot beside "you" */}
        <circle cx="10" cy="38" r="5" fill="var(--orchid)" />

        {/* Luminous traveling tip dot that moves along the curve as you scroll */}
        <circle
          ref={headDotRef}
          cx="72"
          cy="24"
          r="5"
          fill="var(--orchid-bright)"
          stroke="var(--bg)"
          strokeWidth="2"
        />
      </svg>

      {/* Right box: "me" (replacing the photo in the reference image) */}
      <div className="bridge-box bridge-box--me">me</div>

      {/* Companion phrase */}
      <p className="bridge-phrase">
        one <em>message</em> away
      </p>
    </div>
  );
}
