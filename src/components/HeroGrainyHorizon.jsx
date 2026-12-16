import { useMemo } from 'react';

let cachedHeroGrainUrl = null;

/**
 * Generates a fine 160x160 monochrome 35mm photographic film-grain PNG tile on <canvas>
 * for crisp, banding-free Sundog horizon grain across both Cream Light and Obsidian Dark modes.
 */
function getHeroGrainUrl() {
  if (cachedHeroGrainUrl || typeof document === 'undefined') {
    return cachedHeroGrainUrl || '';
  }

  const size = 160;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const d = img.data;
  let s = 3039421;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const u1 = (s & 0xffff) / 65535;
    s = (s * 1664525 + 1013904223) >>> 0;
    const u2 = (s & 0xffff) / 65535;
    const n = u1 + u2 - 1;
    const v = Math.max(0, Math.min(255, Math.round(128 + n * 126)));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  cachedHeroGrainUrl = canvas.toDataURL('image/png');
  return cachedHeroGrainUrl;
}

/**
 * HeroGrainyHorizon — Option #03 ("Sundog Grainy Lavender Horizon")
 * Full-bleed atmospheric lavender horizon sweeping from archival bone-cream (or midnight obsidian)
 * through misty #D3D3FF haze and a luminous curved horizon dome with silky 35mm film grain.
 */
export function HeroGrainyHorizon() {
  const grainUrl = useMemo(() => getHeroGrainUrl(), []);
  const grainStyle = grainUrl ? { backgroundImage: `url(${grainUrl})` } : undefined;

  return (
    <div className="hero-horizon" aria-hidden="true">
      <span className="hero-horizon__sky" />
      <span className="hero-horizon__dome" />
      <span className="hero-horizon__grain hero-horizon__grain--primary" style={grainStyle} />
      <span className="hero-horizon__grain hero-horizon__grain--sky" style={grainStyle} />
      <span className="hero-horizon__bottom-blend" />
    </div>
  );
}
