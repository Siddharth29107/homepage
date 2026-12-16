import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Alignment,
  Fit,
  Layout,
  RuntimeLoader,
  useRive,
} from '@rive-app/react-canvas';
import { BOT_QUOTES } from '../data/portfolioData';
import { BlurIconSwap } from './BlurIconSwap';
import { BlurText } from './reactbits/BlurText';
import { ClickSpark } from './reactbits/ClickSpark';
import { DooPause, DooPlay } from './DooIcons';

// Load Rive WebAssembly locally from /public/rive.wasm (zero external CDN flakiness)
RuntimeLoader.setWasmUrl('/rive.wasm');

/**
 * RiveHeroVisual ("Sid's Bot") — Black & Crimson Red Rive Vector Machine.
 * - Uses an SVG duotone color-matrix filter (`#rive-black-red`) to remap the live
 *   Rive vector canvas in real time to pure obsidian black + electric crimson red.
 * - Greets the visitor with: "hey, i'm sid's bot.. click on me for some wisdom"
 * - On every click: fires Rive's State Machine trigger & reveals a Kafka / existential
 *   quote via ReactBits BlurText!
 */
export const RiveHeroVisual = forwardRef(function RiveHeroVisual({ theme }, ref) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [riveFailed, setRiveFailed] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(-1); // -1 = initial greeting
  const [clickCount, setClickCount] = useState(0);
  const wrapRef = useRef(null);

  const { rive, RiveComponent } = useRive({
    src: '/animations/hero-vector.riv',
    stateMachines: 'State Machine 1',
    autoplay: true,
    layout: new Layout({
      fit: Fit.Cover,
      alignment: Alignment.Center,
    }),
    onLoad: () => setRiveFailed(false),
    onLoadError: () => setRiveFailed(true),
  });

  // Respect user's prefers-reduced-motion preference on initial load
  useEffect(() => {
    if (!rive) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      rive.pause();
      setIsPlaying(false);
    }
  }, [rive]);

  // Keep Rive drawing surface synced cleanly on resize (desktop <-> mobile)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !rive || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(() => {
      rive.resizeDrawingSurfaceToCanvas();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [rive]);

  // Dispense a fresh Kafka / existential quote (never repeating the same one back-to-back)
  const triggerWisdom = useCallback(() => {
    if (rive) {
      if (!isPlaying) {
        rive.play();
        setIsPlaying(true);
      }
      const smName = rive.stateMachineNames?.[0];
      if (smName) {
        const inputs = rive.stateMachineInputs(smName) || [];
        const triggerInput = inputs.find((inp) => typeof inp.fire === 'function');
        if (triggerInput) triggerInput.fire();
      }
    }

    setClickCount((c) => c + 1);
    setQuoteIndex((prev) => {
      if (prev === -1) return 0; // Start with Kafka's iconic "cage in search of a bird"
      let next = Math.floor(Math.random() * BOT_QUOTES.length);
      if (next === prev) next = (prev + 1) % BOT_QUOTES.length;
      return next;
    });
  }, [isPlaying, rive]);

  useImperativeHandle(ref, () => ({ triggerWisdom }), [triggerWisdom]);

  const handleTogglePlay = (event) => {
    event.stopPropagation();
    if (!rive) return;
    if (isPlaying) {
      rive.pause();
      setIsPlaying(false);
    } else {
      rive.play();
      setIsPlaying(true);
    }
  };

  const activeQuote = quoteIndex >= 0 ? BOT_QUOTES[quoteIndex] : null;

  return (
    <div className="sids-bot" data-theme-sync={theme}>
      {/* Hidden SVG filter remapping the live Rive vector canvas to pure Black & Crimson Red */}
      <svg className="sr-svg-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <filter id="rive-black-red" colorInterpolationFilters="sRGB">
            {/* Step 1: Convert frame to luminance grayscale with punchy contrast */}
            <feColorMatrix
              type="matrix"
              values="0.30 0.59 0.11 0 0
                      0.30 0.59 0.11 0 0
                      0.30 0.59 0.11 0 0
                      0    0    0    1 0"
              result="gray"
            />
            {/* Step 2: Duotone transfer: shadows -> pitch black (#070607), mid/high -> electric crimson red (#e5192c) */}
            <feComponentTransfer in="gray">
              <feFuncR type="table" tableValues="0.03 0.05 0.58 0.90 0.98" />
              <feFuncG type="table" tableValues="0.03 0.03 0.05 0.10 0.22" />
              <feFuncB type="table" tableValues="0.04 0.04 0.07 0.14 0.26" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      <div className="sids-bot__layout">
        {/* Interactive Black & Red Rive Machine Canvas */}
        <ClickSpark sparkColor="#e5192c" sparkCount={10} sparkRadius={34} className="sids-bot__spark">
          <div
            ref={wrapRef}
            className="sids-bot__canvas-wrap"
            onClick={triggerWisdom}
            role="button"
            tabIndex={0}
            aria-label="Click Sid's Bot for existential wisdom"
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                triggerWisdom();
              }
            }}
          >
            {!riveFailed ? (
              <RiveComponent className="sids-bot__canvas" />
            ) : (
              <svg width="160" height="160" viewBox="0 0 160 160" fill="none" aria-hidden="true">
                <circle cx="80" cy="80" r="52" stroke="#e5192c" strokeWidth="2" strokeDasharray="5 6" />
                <circle cx="80" cy="80" r="24" fill="#e5192c" />
              </svg>
            )}

            <span className="sids-bot__badge" aria-hidden="true">
              <span className="sids-bot__dot" />
              SID&apos;S BOT · RIVE
            </span>
          </div>
        </ClickSpark>

        {/* Speech / Kafka Wisdom Editorial Column */}
        <div className="sids-bot__speech">
          <div className="sids-bot__header">
            <span className="sids-bot__eyebrow">
              {activeQuote ? `Transmission #${String(clickCount).padStart(2, '0')}` : 'Interactive Machine · Click for wisdom'}
            </span>
            <button
              type="button"
              className="sids-bot__play-btn"
              onClick={handleTogglePlay}
              aria-pressed={!isPlaying}
              aria-label={isPlaying ? 'Pause Rive machine' : 'Play Rive machine'}
            >
              <BlurIconSwap
                showSecond={!isPlaying}
                first={<DooPause size={14} />}
                second={<DooPlay size={14} />}
                size={14}
              />
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>

          <div className="sids-bot__quote-box" aria-live="polite">
            {!activeQuote ? (
              <p className="sids-bot__greeting">
                hey, i&apos;m sid&apos;s bot.. <em>click on me for some wisdom</em>
              </p>
            ) : (
              <blockquote className="sids-bot__blockquote">
                <p className="sids-bot__quote-text">
                  “<BlurText text={activeQuote.text} triggerKey={clickCount} />”
                </p>
                <footer className="sids-bot__author">— {activeQuote.author}</footer>
              </blockquote>
            )}
          </div>

          <div className="sids-bot__actions">
            <button
              type="button"
              className="sids-bot__wisdom-btn"
              onClick={triggerWisdom}
            >
              <span className="sids-bot__wisdom-dot" aria-hidden="true" />
              <span>{activeQuote ? 'Another piece of wisdom' : 'Click for wisdom'}</span>
            </button>
            <span className="sids-bot__hint">Kafka · Dostoevsky · Camus · Borges</span>
          </div>
        </div>
      </div>
    </div>
  );
});
