import type { IconName } from '../engine/types';

type Extra = 'search' | 'board' | 'lock' | 'check' | 'bulb' | 'eye' | 'pin';

const PATHS: Record<IconName | Extra, React.ReactNode> = {
  report: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" />
      <path d="M9 3v3h6V3M8.5 11h7M8.5 14.5h7M8.5 18h4" />
    </>
  ),
  safe: (
    <>
      <rect x="3" y="4" width="18" height="15" rx="1.5" />
      <circle cx="11" cy="11.5" r="3.5" />
      <path d="M11 8v1.2M11 13.8V15M17.5 9v5M6 19v2M16 19v2" />
    </>
  ),
  binder: (
    <>
      <rect x="5" y="3" width="13" height="18" rx="1" />
      <path d="M8 3v18M3.5 7h3M3.5 12h3M3.5 17h3M11 8h4" />
    </>
  ),
  car: (
    <>
      <path d="M3 15v-3l2.2-4.4A2 2 0 0 1 7 6.5h10a2 2 0 0 1 1.8 1.1L21 12v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
      <path d="M5 12h14" />
    </>
  ),
  camera: (
    <>
      <path d="M3 8h11l4-2.5v8L14 11H3Z" />
      <path d="M7 11v4h-2.5M4.5 15v5" />
      <circle cx="6" cy="9.5" r=".6" fill="currentColor" />
    </>
  ),
  speech: (
    <>
      <path d="M4 5h16v11H10l-4.5 3.5V16H4Z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </>
  ),
  letter: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1" />
      <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21Z" />
      <path d="M9 8h6M9 11.5h6M9 15h3.5" />
    </>
  ),
  toll: (
    <>
      <path d="M3 20h18M5 20V9h5v11M10 12h11" />
      <path d="M6.5 12h2" />
      <circle cx="16" cy="8" r="2.5" />
    </>
  ),
  clue: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m14.5 14.5 6 6" />
    </>
  ),
  lie: (
    <>
      <path d="M12 3 2.5 20h19Z" />
      <path d="M12 9.5v5M12 17.2v.3" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.2.9-4.5 4.3 1.1 6.2L12 17l-5.5 3 1.1-6.2-4.5-4.3 6.2-.9Z" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5.5 5.5" />
    </>
  ),
  board: (
    <>
      <rect x="3" y="4" width="18" height="15" rx="1" />
      <circle cx="7.5" cy="8.5" r="1.3" />
      <circle cx="16" cy="9" r="1.3" />
      <circle cx="11" cy="15" r="1.3" />
      <path d="m7.5 8.5 8.5.5-5 6Z" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5L20 7" />,
  bulb: (
    <>
      <path d="M9 17h6M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.3-1 2.5h-5c0-1.2-.4-2-1-2.5Z" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  pin: (
    <>
      <circle cx="12" cy="8" r="4.5" />
      <path d="M12 12.5V21" />
    </>
  ),
};

export function Icon({ name, size = 22, className }: { name: IconName | Extra; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}
