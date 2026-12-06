import { useEffect } from 'react';
import { useGame } from '../store/session';
import { Icon } from '../ui/Icon';
import { Marked } from '../ui/Marked';

const TIER_LABEL = { deduction: 'Match', contradiction: 'Lie caught', master: 'Big discovery' } as const;

/** Big, readable view of one card. Key facts are highlighted so nobody has to read everything. */
export function Reader() {
  const def = useGame((s) => s.def)!;
  const reading = useGame((s) => s.reading);
  const close = () => useGame.getState().openReading(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!reading) return null;
  const e = def.evidence.find((x) => x.id === reading);
  const d = def.truth.deductions.find((x) => x.id === reading);

  return (
    <div className="overlay" onClick={close}>
      <article className="sheet reader" onClick={(ev) => ev.stopPropagation()}>
        {e && (
          <>
            <div className="reader-head">
              <span className="card-icon big">
                <Icon name={e.icon} size={28} />
              </span>
              <h2 className="sheet-title">{e.title}</h2>
            </div>
            <p className="reader-fact">
              <Marked text={e.fact} />
            </p>
            <pre className="reader-body">
              <Marked text={e.body} />
            </pre>
          </>
        )}
        {d && (
          <>
            <div className={`stamp tier-${d.tier}`}>{TIER_LABEL[d.tier]}</div>
            <h2 className="sheet-title">{d.title}</h2>
            <p className="reader-body">{d.text}</p>
          </>
        )}
        <div className="sheet-actions">
          <button className="btn btn-accent" onClick={close}>
            Got it
          </button>
        </div>
      </article>
    </div>
  );
}
