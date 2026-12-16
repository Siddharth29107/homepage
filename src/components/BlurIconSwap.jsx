/**
 * BlurIconSwap — Smoothly crossfades two icons with a Gaussian blur + scale transition.
 * Both icons stay mounted in the same CSS Grid cell (`1 / 1`) so there is zero layout shift.
 */
export function BlurIconSwap({ showSecond, first, second, size = 20 }) {
  return (
    <span
      className="blur-swap"
      style={{ '--swap-size': `${size}px` }}
      aria-hidden="true"
    >
      <span
        className={`blur-swap__slot ${
          !showSecond ? 'blur-swap__slot--active' : 'blur-swap__slot--inactive'
        }`}
      >
        {first}
      </span>
      <span
        className={`blur-swap__slot ${
          showSecond ? 'blur-swap__slot--active' : 'blur-swap__slot--inactive'
        }`}
      >
        {second}
      </span>
    </span>
  );
}
