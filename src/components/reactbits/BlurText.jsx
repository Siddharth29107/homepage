import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * ReactBits-inspired BlurText — animates words from Gaussian blur + slight offset
 * into sharp focus whenever `text` or `triggerKey` changes.
 */
export function BlurText({ text, triggerKey, className = '', delay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const words = el.querySelectorAll('.rb-blur-word');
    if (!words.length) return undefined;

    if (prefersReduced) {
      gsap.set(words, { opacity: 1, y: 0, filter: 'blur(0px)' });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, y: 8, filter: 'blur(9px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.52,
          delay,
          stagger: 0.032,
          ease: 'power3.out',
          clearProps: 'filter,transform',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, triggerKey, delay]);

  const words = text.split(' ');

  return (
    <span ref={ref} className={`rb-blur-text ${className}`}>
      {words.map((word, index) => (
        <span key={`${triggerKey ?? 'static'}-${index}`} className="rb-blur-word">
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
}
