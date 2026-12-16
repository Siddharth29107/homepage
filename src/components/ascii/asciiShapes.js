/**
 * Procedural & Offscreen-Canvas ASCII Target Generators for "My interests"
 *
 * Each generator returns an array of normalized points `{ nx, ny, density, kind, meta }`
 * inside [-1, 1] x [-1, 1], sampled on a clean monospace-proportioned lattice so every
 * resting sculpture looks crisp, recognizable, and shaded — while dynamic 3D shapes
 * (football, vinyl disc, cinema camera reels, charizard tail flame) animate live every frame!
 */

export const PARTICLE_COUNT = 1080;

// Ascending visual density ramp matching the crisp editorial ASCII aesthetic
export const ASCII_RAMP = '.:+*?%S#@';

/**
 * Evenly resample any list of shape points to exactly `targetCount` particles.
 * Excess slots are parked gracefully with `active: false` so morphing is always lossless.
 */
function normalizePool(points, targetCount = PARTICLE_COUNT) {
  if (!points.length) return [];

  const result = [];
  if (points.length >= targetCount) {
    const step = points.length / targetCount;
    for (let i = 0; i < targetCount; i += 1) {
      result.push({ ...points[Math.floor(i * step)], active: true });
    }
  } else {
    for (let i = 0; i < points.length; i += 1) {
      result.push({ ...points[i], active: true });
    }
    // Fill remaining particles by subtly doubling high-density anchor points
    let idx = 0;
    while (result.length < targetCount) {
      const src = points[idx % points.length];
      result.push({
        ...src,
        nx: src.nx + ((idx * 7) % 3 - 1) * 0.008,
        ny: src.ny + ((idx * 11) % 3 - 1) * 0.008,
        active: true,
      });
      idx += 1;
    }
  }
  return result;
}

/**
 * Helper: render any crisp shape on an offscreen 220x220 canvas and sample on a
 * monospace character grid (`cols` x `rows`) so ASCII glyphs align cleanly like typed art!
 */
function sampleOffscreenCanvas(drawFn, cols = 52, rows = 30, targetCount = PARTICLE_COUNT) {
  const size = 220;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.clearRect(0, 0, size, size);
  drawFn(ctx, size);

  const img = ctx.getImageData(0, 0, size, size).data;
  const points = [];

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const px = Math.floor(((c + 0.5) / cols) * size);
      const py = Math.floor(((r + 0.5) / rows) * size);
      const offset = (py * size + px) * 4;
      const red = img[offset];
      const green = img[offset + 1];
      const blue = img[offset + 2];
      const alpha = img[offset + 3];

      if (alpha > 45) {
        // Use green channel as custom semantic tag (e.g. flame tip on Charizard = high green/red)
        // Use luminance + vertical position to create lush 3D-like ASCII character shading!
        const lum = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;
        const ny = (r / (rows - 1)) * 2 - 1;
        const nx = (c / (cols - 1)) * 2 - 1;
        const isSpecial = red > 235 && green > 150 && blue < 80; // Flame / beam marker

        points.push({
          nx: nx * 0.92,
          ny: ny * 0.88,
          density: Math.max(0.12, Math.min(1, lum * 0.78 + (ny + 1) * 0.16)),
          special: isSpecial,
          seed: (r * 37 + c * 17) % 100,
        });
      }
    }
  }

  return normalizePool(points, targetCount);
}

/* ==========================================================================
   1. BASE SHAPE — Bold Sculpted "Hi"
   ========================================================================== */
export function buildHiShape() {
  return sampleOffscreenCanvas(
    (ctx, S) => {
      const grad = ctx.createLinearGradient(0, S * 0.18, 0, S * 0.86);
      grad.addColorStop(0, '#5a5a5a');
      grad.addColorStop(0.45, '#b8b8b8');
      grad.addColorStop(1, '#ffffff');

      ctx.fillStyle = grad;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${Math.round(S * 0.74)}px "Fira Sans", system-ui, sans-serif`;
      ctx.fillText('Hi', S * 0.5, S * 0.53);
    },
    52,
    30
  );
}

/* ==========================================================================
   1B. BUILDING THINGS — Iconic GitHub Octocat Silhouette + Waving Tentacle + Code Glints
   ========================================================================== */
export function buildGithubShape() {
  const bodyPoints = sampleOffscreenCanvas(
    (ctx, S) => {
      const u = S / 100;

      // Rich top-to-bottom 3D sculptural shading so ASCII glyphs show volume
      const bodyGrad = ctx.createLinearGradient(0, 14 * u, 0, 88 * u);
      bodyGrad.addColorStop(0, '#c8c8c8');
      bodyGrad.addColorStop(0.45, '#f2f2f2');
      bodyGrad.addColorStop(1, '#dcdcdc');

      // --- 1. Iconic Pointed Cat Ears (angled cleanly outward like Octocat) ---
      ctx.fillStyle = '#e8e8e8';
      // Left ear
      ctx.beginPath();
      ctx.moveTo(31 * u, 33 * u);
      ctx.quadraticCurveTo(25 * u, 21 * u, 29 * u, 13 * u);
      ctx.quadraticCurveTo(38 * u, 15 * u, 44 * u, 24 * u);
      ctx.closePath();
      ctx.fill();

      // Right ear
      ctx.beginPath();
      ctx.moveTo(73 * u, 33 * u);
      ctx.quadraticCurveTo(79 * u, 21 * u, 75 * u, 13 * u);
      ctx.quadraticCurveTo(66 * u, 15 * u, 60 * u, 24 * u);
      ctx.closePath();
      ctx.fill();

      // --- 2. Broad Rounded Octocat Head ---
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(52 * u, 41 * u, 24.5 * u, 19.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle darker inner crown/face plane for lush ASCII glyph gradation
      ctx.fillStyle = '#9a9a9a';
      ctx.beginPath();
      ctx.ellipse(52 * u, 40 * u, 15.5 * u, 11.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bright crisp cheek highlights so the silhouette edges pop sharply
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.arc(52 * u, 41 * u, 21.5 * u, 0.25, Math.PI - 0.25);
      ctx.stroke();

      // --- 3. Sweeping Octocat Torso & Twin Base Legs ---
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(41 * u, 57 * u);
      ctx.quadraticCurveTo(37 * u, 68 * u, 37 * u, 85 * u);
      ctx.lineTo(47 * u, 85 * u);
      ctx.quadraticCurveTo(49 * u, 75 * u, 52 * u, 75 * u);
      ctx.quadraticCurveTo(55 * u, 75 * u, 57 * u, 85 * u);
      ctx.lineTo(67 * u, 85 * u);
      ctx.quadraticCurveTo(67 * u, 68 * u, 63 * u, 57 * u);
      ctx.closePath();
      ctx.fill();

      // Subtle vertical torso shading
      ctx.fillStyle = '#a8a8a8';
      ctx.beginPath();
      ctx.ellipse(52 * u, 66 * u, 7 * u, 6.5 * u, 0, 0, Math.PI * 2);
      ctx.fill();

      // --- 4. Signature Waving Left Tentacle Tail (animated live in 60fps!) ---
      ctx.strokeStyle = '#f6f6f6';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5.8 * u;
      ctx.beginPath();
      ctx.moveTo(39 * u, 75 * u);
      ctx.bezierCurveTo(28 * u, 79 * u, 24 * u, 71 * u, 18 * u, 66 * u);
      ctx.quadraticCurveTo(14 * u, 63 * u, 11 * u, 66 * u);
      ctx.stroke();

      // --- 5. Subtle Pulsing Commit / Code Glint Sparks (top-right, special highlight) ---
      ctx.fillStyle = '#ffb420';
      // Crisp 4-point spark star
      ctx.beginPath();
      ctx.moveTo(85 * u, 18 * u);
      ctx.lineTo(87 * u, 23 * u);
      ctx.lineTo(92 * u, 25 * u);
      ctx.lineTo(87 * u, 27 * u);
      ctx.lineTo(85 * u, 32 * u);
      ctx.lineTo(83 * u, 27 * u);
      ctx.lineTo(78 * u, 25 * u);
      ctx.lineTo(83 * u, 23 * u);
      ctx.closePath();
      ctx.fill();

      // Secondary tiny commit dot
      ctx.beginPath();
      ctx.arc(87 * u, 39 * u, 2.3 * u, 0, Math.PI * 2);
      ctx.fill();
    },
    54,
    34
  );

  // Tag left tentacle points so they gently wave like a live Octocat tail!
  return bodyPoints.map((pt) => {
    const isTentacle = pt.nx < -0.24 && pt.ny > 0.16 && pt.ny < 0.72;
    return isTentacle ? { ...pt, isTentacle: true } : pt;
  });
}

/* ==========================================================================
   2. FOOTBALL — Iconic Liverpool FC Liver Bird Crest ("You'll Never Walk Alone")
   ========================================================================== */
export function buildLiverpoolShape() {
  return sampleOffscreenCanvas(
    (ctx, S) => {
      const u = S / 100;

      // --- Back Wing (sweeping tall upper-left with distinct notched feather tips) ---
      ctx.fillStyle = '#c8c8c8';
      ctx.beginPath();
      ctx.moveTo(49 * u, 49 * u);
      ctx.quadraticCurveTo(36 * u, 28 * u, 20 * u, 13 * u);
      // Iconic serrated Liver Bird primary feather tips along outer left edge
      ctx.lineTo(24 * u, 21 * u);
      ctx.lineTo(15 * u, 22 * u);
      ctx.lineTo(22 * u, 29 * u);
      ctx.lineTo(15 * u, 32 * u);
      ctx.lineTo(24 * u, 37 * u);
      ctx.lineTo(19 * u, 41 * u);
      ctx.quadraticCurveTo(31 * u, 48 * u, 46 * u, 56 * u);
      ctx.closePath();
      ctx.fill();

      // --- Front Wing (sweeping tall upper-right with iconic feathered silhouette) ---
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.moveTo(52 * u, 50 * u);
      ctx.quadraticCurveTo(66 * u, 26 * u, 82 * u, 11 * u);
      ctx.lineTo(78 * u, 20 * u);
      ctx.lineTo(87 * u, 21 * u);
      ctx.lineTo(79 * u, 28 * u);
      ctx.lineTo(86 * u, 31 * u);
      ctx.lineTo(77 * u, 37 * u);
      ctx.lineTo(82 * u, 41 * u);
      ctx.quadraticCurveTo(70 * u, 49 * u, 56 * u, 58 * u);
      ctx.closePath();
      ctx.fill();

      // Crisp bright wing feather accent lines
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * u;
      ctx.beginPath();
      ctx.moveTo(52 * u, 49 * u);
      ctx.quadraticCurveTo(66 * u, 27 * u, 80 * u, 13 * u);
      ctx.moveTo(49 * u, 48 * u);
      ctx.quadraticCurveTo(36 * u, 28 * u, 22 * u, 15 * u);
      ctx.stroke();

      // --- Proud Upright Torso & Puffed Chest ---
      ctx.fillStyle = '#f2f2f2';
      ctx.beginPath();
      ctx.ellipse(49 * u, 52 * u, 8.5 * u, 14 * u, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Subtle inner chest shading so glyphs show 3D feathered volume
      ctx.fillStyle = '#8e8e8e';
      ctx.beginPath();
      ctx.ellipse(48 * u, 51 * u, 4.5 * u, 8.5 * u, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // --- Graceful S-Curved Neck & Head facing Left ---
      ctx.strokeStyle = '#f4f4f4';
      ctx.lineCap = 'round';
      ctx.lineWidth = 5.4 * u;
      ctx.beginPath();
      ctx.moveTo(46 * u, 41 * u);
      ctx.bezierCurveTo(43 * u, 32 * u, 50 * u, 24 * u, 45 * u, 17 * u);
      ctx.stroke();

      // Head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(44 * u, 16 * u, 5.2 * u, 3.8 * u, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Swept-back head crest plumes
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath();
      ctx.moveTo(47 * u, 14 * u);
      ctx.lineTo(54 * u, 10 * u);
      ctx.moveTo(48 * u, 16 * u);
      ctx.lineTo(55 * u, 14 * u);
      ctx.stroke();

      // Sharp pointed beak facing left
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(40 * u, 14.5 * u);
      ctx.lineTo(31 * u, 16.5 * u);
      ctx.lineTo(40 * u, 18.2 * u);
      ctx.closePath();
      ctx.fill();

      // Iconic liverwort / seaweed sprig held in beak (highlighted special marker!)
      ctx.strokeStyle = '#ffb420';
      ctx.lineWidth = 2.6 * u;
      ctx.beginPath();
      ctx.moveTo(33 * u, 16.8 * u);
      ctx.quadraticCurveTo(27 * u, 21 * u, 25 * u, 26 * u);
      ctx.moveTo(31 * u, 17.5 * u);
      ctx.quadraticCurveTo(26 * u, 15 * u, 23 * u, 17 * u);
      ctx.stroke();

      // --- Sweeping Tail Feathers (fanning down-right) ---
      ctx.fillStyle = '#dcdcdc';
      ctx.beginPath();
      ctx.moveTo(54 * u, 60 * u);
      ctx.lineTo(68 * u, 74 * u);
      ctx.lineTo(62 * u, 75 * u);
      ctx.lineTo(64 * u, 80 * u);
      ctx.lineTo(56 * u, 75 * u);
      ctx.lineTo(52 * u, 65 * u);
      ctx.closePath();
      ctx.fill();

      // --- Slender Legs & Taloned Feet on Perch ---
      ctx.strokeStyle = '#f2f2f2';
      ctx.lineWidth = 2.8 * u;
      ctx.beginPath();
      // Left leg
      ctx.moveTo(46 * u, 64 * u);
      ctx.lineTo(42 * u, 76 * u);
      ctx.lineTo(36 * u, 79 * u);
      ctx.moveTo(42 * u, 76 * u);
      ctx.lineTo(45 * u, 79 * u);
      // Right leg
      ctx.moveTo(51 * u, 64 * u);
      ctx.lineTo(52 * u, 76 * u);
      ctx.lineTo(48 * u, 79 * u);
      ctx.moveTo(52 * u, 76 * u);
      ctx.lineTo(57 * u, 79 * u);
      ctx.stroke();

      // --- Crisp Iconic "L.F.C." Crest Wordmark Underneath ---
      ctx.fillStyle = '#ffb420';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(S * 0.145)}px "Fira Sans", system-ui, sans-serif`;
      ctx.fillText('L.F.C.', S * 0.5, S * 0.90);
    },
    58,
    36
  );
}

/* ==========================================================================
   3. MUSIC — 3D Tilted Spinning Vinyl Disc with Grooves, Label & Spindle
   ========================================================================== */
export function buildVinylShape() {
  const points = [];
  // Concentric rings from inner label to outer rim
  const rings = 22;

  for (let ring = 0; ring < rings; ring += 1) {
    const frac = ring / (rings - 1);
    const radius = 0.14 + frac * 0.80; // leaves clean center spindle hole (< 0.14)
    const count = Math.max(12, Math.round(radius * 92));

    // Distinct visual gap between inner album label and outer vinyl grooves
    if (radius > 0.36 && radius < 0.41) continue;

    for (let j = 0; j < count; j += 1) {
      const angle = (j / count) * Math.PI * 2;
      const isLabel = radius <= 0.36;
      const isRim = radius >= 0.89;
      const grooveWave = Math.sin(radius * 56) * 0.5 + 0.5;

      points.push({
        vr: radius,
        vAngle: angle,
        isLabel,
        isRim,
        grooveWave,
        nx: Math.cos(angle) * radius,
        ny: Math.sin(angle) * radius,
        density: isRim ? 0.95 : isLabel ? 0.86 : 0.36 + grooveWave * 0.42,
        active: true,
        seed: (ring * 19 + j * 7) % 100,
      });
    }
  }

  return normalizePool(points);
}

/* ==========================================================================
   4. POKEMON — Greninja (Crouched Shinobi Silhouette + Flowing Scarf + Spinning Water Shuriken!)
   ========================================================================== */
export function buildGreninjaShape() {
  const shurikenPts = [];
  // Iconic Ash-Greninja / Water Shuriken spinning rapidly beside his outstretched right hand!
  const shurikenCenter = { cx: 0.56, cy: -0.24 };

  // Central hollow water ring
  const ringCount = 30;
  for (let i = 0; i < ringCount; i += 1) {
    const a = (i / ringCount) * Math.PI * 2;
    shurikenPts.push({
      shurikenCenter,
      shurikenRadius: 0.085,
      shurikenAngle: a,
      nx: shurikenCenter.cx + Math.cos(a) * 0.085,
      ny: shurikenCenter.cy + Math.sin(a) * 0.085,
      density: 0.96,
      special: true,
      active: true,
      seed: i * 3,
    });
  }

  // Four razor-sharp swept curved Water Shuriken blades!
  const blades = 4;
  for (let b = 0; b < blades; b += 1) {
    const baseAngle = (b / blades) * Math.PI * 2;
    for (let step = 1; step <= 11; step += 1) {
      const f = step / 11; // 0 -> tip
      const r = 0.095 + f * 0.255;
      // Sleek curved ninja blade sweep + tapered width near tip
      const curve = f * 0.28;
      const halfWidth = (1 - f * 0.86) * 0.19;

      // Leading blade edge
      const aLead = baseAngle + curve - halfWidth * 0.35;
      shurikenPts.push({
        shurikenCenter,
        shurikenRadius: r,
        shurikenAngle: aLead,
        nx: shurikenCenter.cx + Math.cos(aLead) * r,
        ny: shurikenCenter.cy + Math.sin(aLead) * r,
        density: 0.98 - f * 0.14,
        special: true,
        active: true,
        seed: b * 37 + step * 5,
      });

      // Trailing curved blade edge
      if (step < 10) {
        const aTrail = baseAngle + curve + halfWidth;
        shurikenPts.push({
          shurikenCenter,
          shurikenRadius: r * 0.95,
          shurikenAngle: aTrail,
          nx: shurikenCenter.cx + Math.cos(aTrail) * r * 0.95,
          ny: shurikenCenter.cy + Math.sin(aTrail) * r * 0.95,
          density: 0.72 - f * 0.15,
          special: true,
          active: true,
          seed: b * 41 + step * 7,
        });
      }

      // Inner glowing blade spine
      if (step <= 8 && step % 2 === 0) {
        const aMid = baseAngle + curve + halfWidth * 0.28;
        shurikenPts.push({
          shurikenCenter,
          shurikenRadius: r * 0.97,
          shurikenAngle: aMid,
          nx: shurikenCenter.cx + Math.cos(aMid) * r * 0.97,
          ny: shurikenCenter.cy + Math.sin(aMid) * r * 0.97,
          density: 0.56,
          special: true,
          active: true,
          seed: b * 19 + step * 11,
        });
      }
    }
  }

  // Sculpted Greninja ninja body, triple-fin head, billowing tongue-scarf & crouched frog legs
  const bodyBudget = Math.max(120, PARTICLE_COUNT - shurikenPts.length);
  const bodyPoints = sampleOffscreenCanvas(
    (ctx, S) => {
      const u = S / 100; // 0..100 vector coordinate grid

      // --- 1. Billowing Ninja Tongue-Scarf Tail (whipping dramatically left in the wind!) ---
      ctx.fillStyle = '#cfcfcf';
      ctx.beginPath();
      ctx.moveTo(35 * u, 33 * u);
      ctx.bezierCurveTo(24 * u, 28 * u, 13 * u, 31 * u, 4 * u, 24 * u);
      ctx.quadraticCurveTo(9 * u, 36 * u, 16 * u, 42 * u);
      ctx.bezierCurveTo(23 * u, 44 * u, 30 * u, 41 * u, 36 * u, 39 * u);
      ctx.closePath();
      ctx.fill();

      // Secondary lower scarf flutter tail
      ctx.fillStyle = '#b4b4b4';
      ctx.beginPath();
      ctx.moveTo(33 * u, 38 * u);
      ctx.quadraticCurveTo(18 * u, 44 * u, 7 * u, 49 * u);
      ctx.quadraticCurveTo(19 * u, 50 * u, 32 * u, 43 * u);
      ctx.closePath();
      ctx.fill();

      // --- 2. Iconic Swept-Back Head Fins (Tall Central Crest + Twin Angular Ear Blades!) ---
      // Tall upper dorsal fin crest sweeping back-left
      ctx.fillStyle = '#f2f2f2';
      ctx.beginPath();
      ctx.moveTo(45 * u, 20 * u);
      ctx.lineTo(31 * u, 5 * u);
      ctx.lineTo(38 * u, 22 * u);
      ctx.closePath();
      ctx.fill();

      // Upper swept side ear blade
      ctx.fillStyle = '#e4e4e4';
      ctx.beginPath();
      ctx.moveTo(41 * u, 22 * u);
      ctx.lineTo(15 * u, 13 * u);
      ctx.lineTo(36 * u, 27 * u);
      ctx.closePath();
      ctx.fill();

      // Lower swept cheek blade
      ctx.fillStyle = '#d4d4d4';
      ctx.beginPath();
      ctx.moveTo(39 * u, 26 * u);
      ctx.lineTo(18 * u, 24 * u);
      ctx.lineTo(35 * u, 31 * u);
      ctx.closePath();
      ctx.fill();

      // Sharp angular frog-ninja head facing right
      ctx.fillStyle = '#f5f5f5';
      ctx.beginPath();
      ctx.moveTo(36 * u, 25 * u);
      ctx.quadraticCurveTo(44 * u, 16 * u, 55 * u, 23 * u);
      ctx.lineTo(58 * u, 28 * u);
      ctx.lineTo(44 * u, 32 * u);
      ctx.closePath();
      ctx.fill();

      // Intense angular eye recess for crisp ASCII facial contrast
      ctx.fillStyle = '#383838';
      ctx.beginPath();
      ctx.moveTo(46 * u, 24 * u);
      ctx.lineTo(53 * u, 25 * u);
      ctx.lineTo(48 * u, 27 * u);
      ctx.closePath();
      ctx.fill();

      // --- 3. Thick Wrapped Tongue-Scarf Collar around neck & lower jaw ---
      ctx.fillStyle = '#9a9a9a';
      ctx.beginPath();
      ctx.ellipse(44 * u, 35 * u, 12.5 * u, 6.2 * u, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Scarf contour fold highlight
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.1 * u;
      ctx.beginPath();
      ctx.moveTo(33 * u, 35 * u);
      ctx.quadraticCurveTo(44 * u, 39 * u, 55 * u, 34 * u);
      ctx.stroke();

      // --- 4. Sleek Forward-Leaning Shinobi Torso ---
      ctx.fillStyle = '#dcdcdc';
      ctx.beginPath();
      ctx.moveTo(37 * u, 40 * u);
      ctx.lineTo(50 * u, 40 * u);
      ctx.lineTo(46 * u, 63 * u);
      ctx.lineTo(34 * u, 60 * u);
      ctx.closePath();
      ctx.fill();

      // Lighter cream belly / chest diamond shading
      ctx.fillStyle = '#757575';
      ctx.beginPath();
      ctx.ellipse(43 * u, 51 * u, 4.6 * u, 8 * u, 0.14, 0, Math.PI * 2);
      ctx.fill();

      // --- 5. Dynamic Ninja Arms (Left bracing low, Right reaching toward Water Shuriken!) ---
      ctx.strokeStyle = '#ececec';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4.6 * u;

      // Throwing right arm extended up-right toward the spinning Water Shuriken
      ctx.beginPath();
      ctx.moveTo(49 * u, 42 * u);
      ctx.lineTo(60 * u, 38 * u);
      ctx.lineTo(66 * u, 39 * u);
      ctx.stroke();

      // Left arm braced downward-left in classic crouched ninja balance
      ctx.beginPath();
      ctx.moveTo(37 * u, 44 * u);
      ctx.lineTo(27 * u, 56 * u);
      ctx.lineTo(33 * u, 68 * u);
      ctx.stroke();

      // --- 6. Crouched Muscular Frog Legs + Sharp Thigh Fin Flares + Webbed Ninja Feet ---
      // Left crouched thigh (with signature pointed thigh-fin!)
      ctx.fillStyle = '#e2e2e2';
      ctx.beginPath();
      ctx.moveTo(36 * u, 58 * u);
      ctx.lineTo(17 * u, 63 * u);
      ctx.lineTo(24 * u, 74 * u);
      ctx.lineTo(38 * u, 66 * u);
      ctx.closePath();
      ctx.fill();

      // Left shin & wide webbed ninja foot planted low-left
      ctx.strokeStyle = '#efefef';
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(22 * u, 68 * u);
      ctx.lineTo(20 * u, 84 * u);
      ctx.lineTo(11 * u, 87 * u);
      ctx.moveTo(20 * u, 84 * u);
      ctx.lineTo(28 * u, 87 * u);
      ctx.stroke();

      // Right crouched thigh & pointed knee fin extending right
      ctx.fillStyle = '#eaeaea';
      ctx.beginPath();
      ctx.moveTo(44 * u, 59 * u);
      ctx.lineTo(62 * u, 65 * u);
      ctx.lineTo(54 * u, 75 * u);
      ctx.lineTo(41 * u, 67 * u);
      ctx.closePath();
      ctx.fill();

      // Right shin & braced webbed foot
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(57 * u, 69 * u);
      ctx.lineTo(55 * u, 84 * u);
      ctx.lineTo(66 * u, 87 * u);
      ctx.moveTo(55 * u, 84 * u);
      ctx.lineTo(47 * u, 87 * u);
      ctx.stroke();
    },
    54,
    34,
    bodyBudget
  );

  // Tag trailing scarf points on far-left upper band so they subtly ripple like ninja fabric in wind!
  const enrichedBody = bodyPoints.map((pt) => {
    const isScarfTail = pt.nx < -0.32 && pt.ny > -0.56 && pt.ny < 0.04;
    return isScarfTail ? { ...pt, isScarf: true } : pt;
  });

  return normalizePool([...shurikenPts, ...enrichedBody]);
}

/* ==========================================================================
   5. MOVIES — Vintage Cinema Film Camera (Dual Spinning Top Reels + Lens + Live Beam!)
   ========================================================================== */
export function buildCameraShape() {
  const points = [];

  // A. Two live-spinning film reels mounted on top of the camera body
  const reelCenters = [
    { cx: -0.30, cy: -0.42, r: 0.27, dir: 1 },
    { cx: 0.20, cy: -0.42, r: 0.27, dir: 1 },
  ];

  reelCenters.forEach((reel, rIdx) => {
    // Outer reel rim + inner hub + 3 rotating spokes
    const rimPts = 46;
    for (let i = 0; i < rimPts; i += 1) {
      const a = (i / rimPts) * Math.PI * 2;
      points.push({
        reelCenter: reel,
        reelRadius: reel.r,
        reelAngle: a,
        nx: reel.cx + Math.cos(a) * reel.r,
        ny: reel.cy + Math.sin(a) * reel.r,
        density: 0.92,
        active: true,
        seed: (rIdx * 50 + i) % 100,
      });
      if (i % 2 === 0) {
        points.push({
          reelCenter: reel,
          reelRadius: reel.r * 0.72,
          reelAngle: a,
          nx: reel.cx + Math.cos(a) * reel.r * 0.72,
          ny: reel.cy + Math.sin(a) * reel.r * 0.72,
          density: 0.45,
          active: true,
          seed: (rIdx * 50 + i + 13) % 100,
        });
      }
    }
    // 4 spokes per film reel (spin live every frame!)
    for (let s = 0; s < 4; s += 1) {
      const a = (s / 4) * Math.PI * 2;
      for (let step = 1; step <= 6; step += 1) {
        const rr = (step / 6) * reel.r * 0.88;
        points.push({
          reelCenter: reel,
          reelRadius: rr,
          reelAngle: a,
          nx: reel.cx + Math.cos(a) * rr,
          ny: reel.cy + Math.sin(a) * rr,
          density: 0.82,
          active: true,
          seed: (s * 23 + step * 7) % 100,
        });
      }
    }
  });

  // B. Rectangular Cinema Camera Body + Protruding Matte-Box Lens + Shimmering Beam
  const bodyPoints = sampleOffscreenCanvas(
    (ctx, S) => {
      const u = S / 100;

      // Camera main chassis
      const grad = ctx.createLinearGradient(0, 42 * u, 0, 86 * u);
      grad.addColorStop(0, '#9e9e9e');
      grad.addColorStop(1, '#ffffff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(14 * u, 44 * u, 50 * u, 38 * u, 5 * u);
      ctx.fill();

      // Inner dark detail window on side of camera body
      ctx.fillStyle = '#484848';
      ctx.fillRect(22 * u, 52 * u, 28 * u, 16 * u);

      // Matte-box trapezoid cinema lens pointing right
      ctx.fillStyle = '#ededed';
      ctx.beginPath();
      ctx.moveTo(64 * u, 52 * u);
      ctx.lineTo(80 * u, 45 * u);
      ctx.lineTo(80 * u, 79 * u);
      ctx.lineTo(64 * u, 72 * u);
      ctx.closePath();
      ctx.fill();

      // Subtle tripod base stub
      ctx.fillStyle = '#cfcfcf';
      ctx.fillRect(32 * u, 82 * u, 14 * u, 6 * u);

      // Live shimmering projector beam cone streaming right out of the lens!
      ctx.fillStyle = '#ffb420';
      ctx.beginPath();
      ctx.moveTo(82 * u, 51 * u);
      ctx.lineTo(98 * u, 35 * u);
      ctx.lineTo(98 * u, 88 * u);
      ctx.lineTo(82 * u, 73 * u);
      ctx.closePath();
      ctx.fill();
    },
    52,
    30
  );

  // Merge spinning reels + body cleanly into exact PARTICLE_COUNT
  const combined = [
    ...points,
    ...bodyPoints.slice(0, Math.max(0, PARTICLE_COUNT - points.length)),
  ];

  return normalizePool(combined);
}
