import { useMemo } from 'react';
import { cluesLeft, isLocationOpen } from '../engine/progress';
import { inHand, useGame } from '../store/session';
import { Icon } from '../ui/Icon';
import { H, SCENES, W } from './art';

/** Search mode: pick a place, then click things in the picture to find clues. */
export function SceneView() {
  const def = useGame((s) => s.def)!;
  const session = useGame((s) => s.session)!;
  const locationId = useGame((s) => s.location);
  const bubble = useGame((s) => s.bubble);
  const { enterLocation, inspectSpot } = useGame.getState();

  const known = useMemo(() => inHand(def, session), [def, session]);
  const found = useMemo(() => new Set(session.found), [session.found]);
  const loc = def.locations.find((l) => l.id === locationId) ?? null;

  return (
    <div className="search">
      <nav className="places" aria-label="Places">
        {def.locations.map((l) => {
          const open = isLocationOpen(l, known);
          const left = cluesLeft(def, l.id, found);
          const visited = session.visited.includes(l.id);
          return (
            <button
              key={l.id}
              className={`place${l.id === locationId ? ' is-here' : ''}${open ? '' : ' is-locked'}${open && !visited && l.id !== locationId ? ' is-fresh' : ''}`}
              onClick={() =>
                open
                  ? enterLocation(l.id)
                  : useGame.setState({ feedback: { id: Date.now(), kind: 'info', title: 'Locked', text: l.lockedHint ?? 'Find more clues first.' } })
              }
            >
              {open ? (
                <>
                  <span className="place-name">{l.name}</span>
                  <span className="place-meta">
                    {left ? (
                      `${left} clue${left > 1 ? 's' : ''} left`
                    ) : (
                      <>
                        <Icon name="check" size={13} /> searched
                      </>
                    )}
                  </span>
                </>
              ) : (
                <>
                  <span className="place-name">
                    <span className="redact-inline">{l.name.replace(/\S/g, 'x')}</span>
                  </span>
                  <span className="place-meta">
                    <Icon name="lock" size={13} /> locked
                  </span>
                </>
              )}
            </button>
          );
        })}
      </nav>

      {loc && (
        <div className="scene-wrap">
          <div className="scene-intro">
            <b>{loc.name}.</b> {loc.intro}
          </div>
          <div className="scene">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={loc.name}>
              {SCENES[loc.scene].draw(def.people)}
              {Object.entries(SCENES[loc.scene].spots(def.people)).map(([spot, r]) => {
                const clue = def.evidence.find((e) => e.foundAt?.location === loc.id && e.foundAt.spot === spot);
                const decor = loc.decor?.some((d) => d.spot === spot);
                if (!clue && !decor) return null; // only things worth clicking are clickable
                const done = clue && found.has(clue.id);
                return (
                  <g
                    key={spot}
                    className={`spot${clue ? ' spot-clue' : ' spot-decor'}${done ? ' is-done' : ''}`}
                    onClick={() => inspectSpot(spot)}
                    role="button"
                    aria-label={spot}
                  >
                    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="10" className="spot-hit" />
                    {clue && !done && <path className="glint" d={`M${r.x + r.w - 14} ${r.y + 4} l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4Z`} />}
                    {done && (
                      <g transform={`translate(${r.x + r.w - 18} ${r.y - 4})`}>
                        <circle r="15" className="done-badge" />
                        <path d="M-7 0 l5 5 9 -10" className="done-check" />
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
            {bubble && (() => {
              const r = SCENES[loc.scene].spots(def.people)[bubble.spot];
              if (!r) return null;
              const left = ((r.x + r.w / 2) / W) * 100;
              const top = (r.y / H) * 100;
              return (
                <div key={bubble.at} className="bubble" style={{ left: `${Math.min(Math.max(left, 16), 84)}%`, top: `${Math.max(top, 8)}%` }}>
                  {bubble.text.replace(/\*\*/g, '')}
                </div>
              );
            })()}
          </div>
          <div className="scene-foot muted">Click things in the picture to search them. A sparkle means something is there.</div>
        </div>
      )}
    </div>
  );
}
