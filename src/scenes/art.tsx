import type { ReactNode } from 'react';
import type { Person, SceneKind } from '../engine/types';
import { PortraitG } from '../ui/Portrait';

// Scenes are drawn in code on a 1000×560 canvas. Each template exposes named spots;
// a case decides which spots hide clues (see engine/scenes.ts for the spot names).

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface SceneArt {
  draw: (people: Person[]) => ReactNode;
  spots: (people: Person[]) => Record<string, Rect>;
}

export const W = 1000;
export const H = 560;

const INK = '#1b1a1d';

function drawBrick() {
  const rows = [];
  for (let y = 0; y < 330; y += 28) {
    rows.push(<line key={`h${y}`} x1="0" y1={y} x2={W} y2={y} stroke="#3b2925" strokeWidth="2" />);
    for (let x = (y / 28) % 2 ? 0 : 40; x < W; x += 80)
      rows.push(<line key={`v${y}-${x}`} x1={x} y1={y} x2={x} y2={y + 28} stroke="#3b2925" strokeWidth="2" />);
  }
  return <g>{rows}</g>;
}

const office: SceneArt = {
  spots: () => ({
    binder: { x: 88, y: 66, w: 224, h: 100 },
    cabinet: { x: 84, y: 240, w: 162, h: 236 },
    clock: { x: 655, y: 46, w: 90, h: 90 },
    computer: { x: 420, y: 230, w: 140, h: 100 },
    safe: { x: 712, y: 252, w: 216, h: 226 },
  }),
  draw: () => (
    <g>
      <rect width={W} height={400} fill="#34323a" />
      <rect y={400} width={W} height={160} fill="#2a2624" />
      <rect y={394} width={W} height={8} fill="#25232a" />
      {/* window */}
      <rect x="380" y="64" width="220" height="156" fill="#4d5566" stroke="#25232a" strokeWidth="8" />
      {[84, 104, 124, 144, 164, 184, 204].map((y) => (
        <line key={y} x1="384" y1={y} x2="596" y2={y} stroke="#3c4352" strokeWidth="5" />
      ))}
      {/* clock */}
      <circle cx="700" cy="91" r="36" fill="#e9e2d3" stroke="#25232a" strokeWidth="6" />
      <line x1="700" y1="91" x2="700" y2="68" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <line x1="700" y1="91" x2="718" y2="99" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {/* shelf with binders */}
      <rect x="90" y="160" width="220" height="10" fill="#4b3d33" />
      {[
        ['#5a6b7d', 96],
        ['#6b6158', 128],
        ['#c86a55', 160],
        ['#5a6b7d', 192],
        ['#4c4a55', 224],
        ['#6b6158', 256],
      ].map(([c, x]) => (
        <g key={x}>
          <rect x={x as number} y="76" width="28" height="84" fill={c as string} />
          <rect x={(x as number) + 7} y="92" width="14" height="18" fill="#e9e2d3" opacity=".8" />
        </g>
      ))}
      {/* filing cabinet */}
      <rect x="90" y="246" width="150" height="226" fill="#4a4f57" />
      {[256, 330, 404].map((y) => (
        <g key={y}>
          <rect x="100" y={y} width="130" height="62" fill="#555b64" />
          <rect x="145" y={y + 26} width="40" height="9" rx="3" fill="#2b2e33" />
          <rect x="150" y={y + 8} width="30" height="12" fill="#e9e2d3" opacity=".7" />
        </g>
      ))}
      {/* desk + computer */}
      <rect x="430" y="240" width="120" height="82" rx="4" fill="#222126" stroke="#4a4f57" strokeWidth="6" />
      <rect x="478" y="322" width="24" height="14" fill="#4a4f57" />
      <rect x="340" y="336" width="300" height="18" fill="#5a4636" />
      <rect x="352" y="354" width="14" height="120" fill="#4b3a2d" />
      <rect x="614" y="354" width="14" height="120" fill="#4b3a2d" />
      {/* safe */}
      <rect x="720" y="260" width="200" height="210" rx="6" fill="#4a4f57" />
      <rect x="734" y="274" width="172" height="182" rx="4" fill="#565c66" stroke="#3a3e45" strokeWidth="4" />
      <circle cx="800" cy="364" r="34" fill="#3a3e45" />
      <circle cx="800" cy="364" r="22" fill="#6a717c" />
      <line x1="800" y1="364" x2="800" y2="346" stroke={INK} strokeWidth="4" />
      <rect x="858" y="318" width="34" height="48" rx="3" fill="#2b2e33" />
      {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={863 + c * 13} y={324 + r * 13} width="9" height="9" fill="#8a919c" />))}
      <rect x="730" y="470" width="20" height="8" fill="#2b2e33" />
      <rect x="890" y="470" width="20" height="8" fill="#2b2e33" />
    </g>
  ),
};

const lot: SceneArt = {
  spots: () => ({
    camera: { x: 596, y: 36, w: 150, h: 96 },
    door: { x: 424, y: 150, w: 124, h: 182 },
    dumpster: { x: 752, y: 222, w: 216, h: 156 },
  }),
  draw: () => (
    <g>
      <rect width={W} height={330} fill="#4a3430" />
      {drawBrick()}
      <rect y={330} width={W} height={230} fill="#2b2b2e" />
      {[80, 280, 480, 680, 880].map((x) => (
        <line key={x} x1={x} y1="380" x2={x - 60} y2="560" stroke="#d4d4d8" strokeWidth="6" opacity=".55" />
      ))}
      {/* staff door */}
      <rect x="430" y="156" width="112" height="174" fill="#3a3f46" stroke="#25262b" strokeWidth="6" />
      <rect x="448" y="178" width="76" height="26" fill="#e9e2d3" />
      <text x="486" y="196" textAnchor="middle" fontSize="13" fontFamily="Courier Prime, monospace" fill={INK} fontWeight="700">
        STAFF ONLY
      </text>
      <circle cx="526" cy="250" r="6" fill="#8a919c" />
      {/* lamp */}
      <rect x="330" y="96" width="8" height="40" fill="#25262b" />
      <path d="M314 136 h40 l-8 14 h-24 Z" fill="#25262b" />
      {/* camera */}
      <rect x="700" y="60" width="10" height="50" fill="#25262b" />
      <rect x="670" y="104" width="50" height="8" fill="#25262b" />
      <path d="M608 64 h86 l16 -12 v44 l-16 -12 h-86 Z" fill="#d8d3c8" stroke="#25262b" strokeWidth="4" />
      <circle cx="622" cy="74" r="7" fill="#c86a55" />
      {/* dumpster */}
      <rect x="760" y="240" width="200" height="130" fill="#3b4250" />
      <path d="M752 240 h216 l-14 -14 h-188 Z" fill="#2f3541" />
      {[790, 840, 890, 930].map((x) => (
        <line key={x} x1={x} y1="252" x2={x} y2="360" stroke="#2f3541" strokeWidth="5" />
      ))}
      <rect x="770" y="370" width="16" height="10" fill="#1b1a1d" />
      <rect x="934" y="370" width="16" height="10" fill="#1b1a1d" />
    </g>
  ),
};

const SEATS = [190, 440, 690];

const interview: SceneArt = {
  spots: (people) => {
    const out: Record<string, Rect> = { folder: { x: 440, y: 342, w: 120, h: 52 } };
    people.slice(0, 3).forEach((p, i) => (out[p.id] = { x: SEATS[i], y: 176, w: 160, h: 166 }));
    return out;
  },
  draw: (people) => (
    <g>
      <rect width={W} height={H} fill="#33313a" />
      <rect x="300" y="40" width="400" height="110" fill="#262830" stroke="#1f2026" strokeWidth="8" />
      <line x1="320" y1="60" x2="380" y2="130" stroke="#3a3d47" strokeWidth="6" />
      <rect y={470} width={W} height={90} fill="#2a2624" />
      {people.slice(0, 3).map((p, i) => (
        <PortraitG key={p.id} look={p.look} x={SEATS[i]} y={186} scale={1.33} />
      ))}
      {/* table */}
      <path d="M120 350 h760 l40 46 h-840 Z" fill="#6b5442" />
      <rect x="80" y="396" width="840" height="74" fill="#4b3a2d" />
      {people.slice(0, 3).map((p, i) => (
        <g key={p.id}>
          <rect x={SEATS[i] + 25} y="408" width="110" height="26" fill="#e9e2d3" />
          <text x={SEATS[i] + 80} y="426" textAnchor="middle" fontSize="14" fontFamily="Courier Prime, monospace" fill={INK}>
            {p.name.split(' ')[0]}
          </text>
        </g>
      ))}
      {/* folder */}
      <path d="M452 360 h96 l8 26 h-112 Z" fill="#c9a46b" stroke="#8d6f42" strokeWidth="3" />
      <rect x="470" y="354" width="34" height="8" fill="#c9a46b" />
    </g>
  ),
};

const bar: SceneArt = {
  spots: () => ({
    board: { x: 74, y: 54, w: 232, h: 152 },
    counter: { x: 246, y: 230, w: 160, h: 120 },
    jukebox: { x: 792, y: 192, w: 146, h: 246 },
  }),
  draw: () => (
    <g>
      <rect width={W} height={H} fill="#3a2f2c" />
      {/* bottles */}
      <rect x="380" y="120" width="360" height="8" fill="#5b4636" />
      <rect x="380" y="210" width="360" height="8" fill="#5b4636" />
      {[400, 440, 480, 530, 570, 620, 660, 700].map((x, i) => (
        <g key={x}>
          <rect x={x} y={i % 2 ? 70 : 80} width="22" height={i % 2 ? 50 : 40} rx="4" fill={['#7d5a44', '#5a6b7d', '#8a7a5a', '#6b4f4f'][i % 4]} />
          <rect x={x + 6} y={i % 2 ? 58 : 68} width="10" height="14" fill="#2a2320" />
          <rect x={x + 4} y={164} width="26" height="46" rx="4" fill={['#5a6b7d', '#7d5a44', '#6b4f4f', '#8a7a5a'][i % 4]} />
        </g>
      ))}
      {/* chalkboard */}
      <rect x="80" y="60" width="220" height="140" fill="#26292b" stroke="#5b4636" strokeWidth="8" />
      <text x="190" y="118" textAnchor="middle" fontSize="22" fontFamily="Courier Prime, monospace" fill="#e9e2d3">
        GAME NIGHT
      </text>
      <text x="190" y="150" textAnchor="middle" fontSize="16" fontFamily="Courier Prime, monospace" fill="#c86a55">
        MONDAY 10 PM
      </text>
      {/* counter */}
      <rect y="340" width={W} height="40" fill="#5b4636" />
      <rect y="380" width={W} height="180" fill="#3e302a" />
      {/* receipt spike */}
      <rect x="318" y="330" width="24" height="10" fill="#25262b" />
      <line x1="330" y1="330" x2="330" y2="250" stroke="#8a919c" strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={300 + i * 4} y={268 + i * 16} width="56" height="22" fill="#e9e2d3" transform={`rotate(${i * 7 - 7} 330 ${279 + i * 16})`} />
      ))}
      {/* glasses */}
      <rect x="500" y="306" width="26" height="34" rx="3" fill="#8a919c" opacity=".5" />
      <rect x="560" y="312" width="22" height="28" rx="3" fill="#8a919c" opacity=".5" />
      {/* jukebox */}
      <path d="M800 430 V260 a65 65 0 0 1 130 0 V430 Z" fill="#6b4f4f" />
      <path d="M816 420 V266 a49 49 0 0 1 98 0 V420 Z" fill="#c86a55" opacity=".8" />
      <rect x="828" y="300" width="74" height="60" fill="#e9e2d3" opacity=".85" />
      {[318, 334, 350].map((y) => (
        <line key={y} x1="836" y1={y} x2="894" y2={y} stroke={INK} strokeWidth="2" />
      ))}
    </g>
  ),
};

const toll: SceneArt = {
  spots: () => ({
    booth: { x: 112, y: 172, w: 276, h: 276 },
    screen: { x: 548, y: 156, w: 344, h: 226 },
  }),
  draw: () => (
    <g>
      <rect width={W} height={H} fill="#2f3440" />
      <path d="M0 300 Q250 220 500 300 Q750 220 1000 300 V330 H0 Z" fill="#3b4250" />
      {[60, 180, 300, 420, 540, 660, 780, 900].map((x) => (
        <line key={x} x1={x} y1="262" x2={x} y2="320" stroke="#4a5262" strokeWidth="4" />
      ))}
      <rect y="330" width={W} height="230" fill="#2b2b2e" />
      <line x1="0" y1="450" x2={W} y2="450" stroke="#d4d4d8" strokeWidth="5" strokeDasharray="40 30" opacity=".5" />
      {/* booth */}
      <rect x="120" y="180" width="260" height="260" fill="#4a4f57" />
      <rect x="140" y="200" width="220" height="110" fill="#5d6878" stroke="#3a3e45" strokeWidth="6" />
      <rect x="100" y="160" width="300" height="24" fill="#c86a55" />
      <text x="250" y="178" textAnchor="middle" fontSize="16" fontFamily="Courier Prime, monospace" fill="#1b1210" fontWeight="700">
        HARLAN BRIDGE TOLL
      </text>
      {/* camera screen */}
      <rect x="556" y="164" width="328" height="210" rx="6" fill="#1d1e22" stroke="#4a4f57" strokeWidth="8" />
      <rect x="572" y="180" width="296" height="178" fill="#2a3a3a" opacity=".6" />
      <path d="M640 320 h130 v-30 h-30 l-14 -24 h-56 l-12 24 h-18 Z" fill="#14151a" />
      <circle cx="668" cy="322" r="11" fill="#14151a" />
      <circle cx="748" cy="322" r="11" fill="#14151a" />
      <text x="590" y="204" fontSize="14" fontFamily="Courier Prime, monospace" fill="#c86a55">
        ● REC CAM 2
      </text>
      <rect x="704" y="374" width="32" height="40" fill="#4a4f57" />
    </g>
  ),
};

const desk: SceneArt = {
  spots: () => ({
    drawer: { x: 322, y: 372, w: 356, h: 166 },
    mug: { x: 742, y: 214, w: 120, h: 130 },
    photo: { x: 112, y: 150, w: 166, h: 196 },
  }),
  draw: () => (
    <g>
      <rect width={W} height={H} fill="#34323a" />
      <rect y="300" width={W} height="260" fill="#5a4636" />
      <rect y="300" width={W} height="14" fill="#6b5442" />
      {/* papers + keyboard */}
      <rect x="390" y="250" width="200" height="56" rx="4" fill="#2b2a2f" />
      {[0, 1, 2].map((r) => (
        <line key={r} x1="404" y1={266 + r * 14} x2="576" y2={266 + r * 14} stroke="#4a4f57" strokeWidth="6" strokeDasharray="10 4" />
      ))}
      <rect x="600" y="270" width="110" height="36" fill="#e9e2d3" transform="rotate(-6 655 288)" />
      {/* photo frame */}
      <rect x="120" y="158" width="150" height="180" fill="#3e302a" />
      <rect x="134" y="172" width="122" height="136" fill="#8aa0b0" />
      <rect x="134" y="260" width="122" height="48" fill="#c9b48a" />
      <circle cx="176" cy="226" r="16" fill="#c99a7b" />
      <ellipse cx="220" cy="262" rx="20" ry="12" fill="#6b5a48" />
      {/* mug */}
      <rect x="760" y="230" width="80" height="96" rx="8" fill="#c86a55" />
      <path d="M840 252 q30 0 30 26 q0 26 -30 26" stroke="#c86a55" strokeWidth="10" fill="none" />
      <ellipse cx="800" cy="232" rx="40" ry="8" fill="#3e2a22" />
      {/* drawer */}
      <rect x="330" y="380" width="340" height="150" fill="#4b3a2d" stroke="#3e302a" strokeWidth="6" />
      <rect x="465" y="440" width="70" height="14" rx="6" fill="#8a919c" />
    </g>
  ),
};

export const SCENES: Record<SceneKind, SceneArt> = { office, lot, interview, bar, toll, desk };
