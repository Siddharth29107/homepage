/**
 * ReactBits-inspired SplitText — splits a string into individual characters (or words)
 * wrapped in clean inline-block spans so GSAP timelines can stagger them seamlessly.
 */
export function SplitText({
  text,
  by = 'chars',
  className = '',
  itemClassName = 'rb-split-char',
}) {
  const tokens = by === 'words' ? text.split(/(\s+)/) : Array.from(text);

  return (
    <span className={`rb-split ${className}`} aria-label={text}>
      {tokens.map((token, idx) => {
        if (token === ' ') {
          return (
            <span key={idx} className="rb-split-space" aria-hidden="true">
              &nbsp;
            </span>
          );
        }
        return (
          <span key={idx} className="rb-split-mask" aria-hidden="true">
            <span className={itemClassName}>{token}</span>
          </span>
        );
      })}
    </span>
  );
}
