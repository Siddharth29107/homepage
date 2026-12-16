/**
 * Minimal Duo-Stroke SVG Icons inspired by dooicons (https://dooicons.vercel.app/)
 * - Consistent 24x24 viewBox
 * - 1.75px rounded strokes with soft duo-tone fill (0.16 opacity)
 * - Always pass `aria-hidden="true"` when decorative beside visible text
 */

function IconBase({ size = 20, className = '', children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function DooLinkedIn(props) {
  return (
    <IconBase {...props}>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M8 11v5" />
      <path d="M8 8.2v.05" strokeWidth="2.2" />
      <path d="M12 16v-5" />
      <path d="M16 16v-3a2 2 0 0 0-4 0" />
    </IconBase>
  );
}

export function DooInstagram(props) {
  return (
    <IconBase {...props}>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function DooGitHub(props) {
  return (
    <IconBase {...props}>
      <path
        d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </IconBase>
  );
}

export function DooSun(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity="0.18" />
      <path d="M12 2.75v2" />
      <path d="M12 19.25v2" />
      <path d="M4.75 12h-2" />
      <path d="M21.25 12h-2" />
      <path d="m6.1 6.1 1.4 1.4" />
      <path d="m16.5 16.5 1.4 1.4" />
      <path d="m17.9 6.1-1.4 1.4" />
      <path d="m7.5 16.5-1.4 1.4" />
    </IconBase>
  );
}

export function DooMoon(props) {
  return (
    <IconBase {...props}>
      <path
        d="M20.2 14.3A8.2 8.2 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </IconBase>
  );
}

export function DooSunset(props) {
  return (
    <IconBase {...props}>
      <path
        d="M7.5 15a4.5 4.5 0 0 1 9 0"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="M12 4.5v3" />
      <path d="m6.2 8.2 1.8 1.8" />
      <path d="m17.8 8.2-1.8 1.8" />
      <path d="M3 15h18" />
      <path d="M6.5 19h11" />
    </IconBase>
  );
}

export function DooSearch(props) {
  return (
    <IconBase {...props}>
      <circle cx="10.75" cy="10.75" r="6.75" fill="currentColor" fillOpacity="0.12" />
      <path d="m20.25 20.25-4.4-4.4" />
    </IconBase>
  );
}

export function DooClose(props) {
  return (
    <IconBase {...props}>
      <path d="M6.5 6.5 17.5 17.5" />
      <path d="M17.5 6.5 6.5 17.5" />
    </IconBase>
  );
}

export function DooMail(props) {
  return (
    <IconBase {...props}>
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="m4.5 7.2 6.6 4.7a1.55 1.55 0 0 0 1.8 0l6.6-4.7" />
    </IconBase>
  );
}

export function DooPhone(props) {
  return (
    <IconBase {...props}>
      <path
        d="M6.8 3.6h2.7c.6 0 1.1.4 1.3 1l.9 3c.15.5 0 1.1-.4 1.45l-1.5 1.3a12.4 12.4 0 0 0 3.85 3.85l1.3-1.5c.35-.4.95-.55 1.45-.4l3 .9c.6.2 1 .7 1 1.3v2.7c0 .85-.7 1.5-1.55 1.45A15.4 15.4 0 0 1 5.35 5.15C5.3 4.3 5.95 3.6 6.8 3.6Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
    </IconBase>
  );
}

export function DooCopy(props) {
  return (
    <IconBase {...props}>
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
    </IconBase>
  );
}

export function DooCheck(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" />
      <path d="m8.4 12.3 2.4 2.4 4.8-5.1" />
    </IconBase>
  );
}

export function DooArrowUpRight(props) {
  return (
    <IconBase {...props}>
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </IconBase>
  );
}

export function DooArrowDown(props) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14" />
      <path d="m7 14 5 5 5-5" />
    </IconBase>
  );
}

export function DooChevronDown(props) {
  return (
    <IconBase {...props}>
      <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    </IconBase>
  );
}

export function DooPlay(props) {
  return (
    <IconBase {...props}>
      <path
        d="M7.5 5.6a1.1 1.1 0 0 1 1.65-.95l10 6.4a1.1 1.1 0 0 1 0 1.9l-10 6.4A1.1 1.1 0 0 1 7.5 18.4V5.6Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
    </IconBase>
  );
}

export function DooPause(props) {
  return (
    <IconBase {...props}>
      <rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" fillOpacity="0.18" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" fillOpacity="0.18" />
    </IconBase>
  );
}

export function DooMusic(props) {
  return (
    <IconBase {...props}>
      <path d="M9 17.5V6.6l10-1.9v10.9" />
      <circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" fillOpacity="0.18" />
      <circle cx="16.5" cy="15.6" r="2.5" fill="currentColor" fillOpacity="0.18" />
    </IconBase>
  );
}

export function DooSync(props) {
  return (
    <IconBase {...props}>
      <path d="M20 11a8 8 0 0 0-14.5-4.6L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.6L20 16" />
      <path d="M20 20v-4h-4" />
    </IconBase>
  );
}

