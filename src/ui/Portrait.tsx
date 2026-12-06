import type { Look } from '../engine/types';

/** Simple drawn bust. Rendered inside an <svg>; (x, y) is the top-left of a 120×140 box. */
export function PortraitG({ look, x = 0, y = 0, scale = 1 }: { look: Look; x?: number; y?: number; scale?: number }) {
  const { skin, hair, hairStyle, shirt } = look;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {hairStyle === 'long' && <path d="M30 55 Q28 115 40 125 L80 125 Q92 115 90 55 Z" fill={hair} />}
      <path d="M12 140 Q14 100 60 98 Q106 100 108 140 Z" fill={shirt} />
      <rect x="51" y="78" width="18" height="24" rx="6" fill={skin} />
      <ellipse cx="60" cy="58" rx="27" ry="31" fill={skin} />
      {hairStyle === 'short' && <path d="M33 54 Q32 24 60 24 Q88 24 87 54 Q80 38 60 38 Q40 38 33 54 Z" fill={hair} />}
      {hairStyle === 'long' && <path d="M32 58 Q30 22 60 22 Q90 22 88 58 Q78 36 60 36 Q42 36 32 58 Z" fill={hair} />}
      {hairStyle === 'bun' && (
        <>
          <circle cx="60" cy="20" r="11" fill={hair} />
          <path d="M33 54 Q32 26 60 26 Q88 26 87 54 Q78 38 60 38 Q42 38 33 54 Z" fill={hair} />
        </>
      )}
      {hairStyle === 'curly' &&
        [36, 46, 56, 66, 76, 84].map((cx, i) => <circle key={i} cx={cx} cy={i % 2 ? 30 : 36} r="10" fill={hair} />)}
      <circle cx="50" cy="60" r="2.6" fill="#2a2622" />
      <circle cx="70" cy="60" r="2.6" fill="#2a2622" />
      <path d="M52 74 Q60 78 68 74" stroke="#2a2622" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Portrait({ look, size = 48 }: { look: Look; size?: number }) {
  return (
    <svg width={size} height={(size * 140) / 120} viewBox="0 0 120 140" aria-hidden className="portrait">
      <rect width="120" height="140" fill="#3a3833" />
      <PortraitG look={look} />
    </svg>
  );
}
