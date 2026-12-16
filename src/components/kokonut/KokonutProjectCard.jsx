import { useRef, useState } from 'react';
import { BlurIconSwap } from '../BlurIconSwap';
import { DooArrowUpRight, DooClose } from '../DooIcons';

/**
 * Kokonut UI-inspired CardFlip + Spotlight surface for "What I've built".
 * - Borderless open tonal surface (uses only a razor-thin top alpha hairline + hover depth)
 * - Pointer-tracking radial orchid light sheen (`--mx`, `--my`)
 * - Interactive 3D flip revealing build blueprint & placeholder swap guide
 */
export function KokonutProjectCard({ project, onAskClick }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const cardRef = useRef(null);

  const handlePointerMove = (event) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <article
      ref={cardRef}
      id={project.id}
      className={`koko-card ${isFlipped ? 'koko-card--flipped' : ''}`}
      onPointerMove={handlePointerMove}
    >
      <div className="koko-card__inner">
        {/* FRONT FACE */}
        <div className="koko-card__face koko-card__face--front">
          <div className="koko-card__spotlight" aria-hidden="true" />

          <div className="koko-card__top">
            <span className="koko-card__index">{project.index}</span>
            <span className="koko-card__status">
              <span className="koko-card__pulse" aria-hidden="true" />
              {project.status}
            </span>
          </div>

          <div className="koko-card__body">
            <h3 className="koko-card__title">{project.title}</h3>
            <p className="koko-card__summary">{project.summary}</p>
          </div>

          <div className="koko-card__foot">
            <ul className="koko-tags" aria-label="Planned stack">
              {project.stack.map((tech) => (
                <li key={tech} className="koko-tag">
                  {tech}
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="koko-flip-btn"
              onClick={() => setIsFlipped(true)}
              aria-label={`Inspect blueprint for ${project.title}`}
            >
              <span>Inspect</span>
              <BlurIconSwap
                showSecond={isFlipped}
                first={<DooArrowUpRight size={15} />}
                second={<DooClose size={14} />}
                size={15}
              />
            </button>
          </div>
        </div>

        {/* BACK FACE (Blueprint & Customization Notes) */}
        <div className="koko-card__face koko-card__face--back">
          <div className="koko-card__top">
            <span className="koko-card__index">Blueprint · {project.index}</span>
            <button
              type="button"
              className="koko-flip-btn"
              onClick={() => setIsFlipped(false)}
              aria-label={`Flip back ${project.title}`}
            >
              <span>Back</span>
              <DooClose size={14} />
            </button>
          </div>

          <div className="koko-card__body">
            <h3 className="koko-card__title">{project.title}</h3>
            <p className="koko-card__blueprint">{project.placeholderNote}</p>
            <ul className="koko-checklist">
              <li>Indexed in Serif Search Drawer</li>
              <li>Target year: {project.year}</li>
              <li>Edit in src/data/portfolioData.js</li>
            </ul>
          </div>

          <div className="koko-card__foot">
            <a
              href={project.href}
              className="koko-cta-link"
              onClick={(event) => {
                event.preventDefault();
                onAskClick('#contact');
              }}
            >
              <span>Ask Sid about this build</span>
              <DooArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
