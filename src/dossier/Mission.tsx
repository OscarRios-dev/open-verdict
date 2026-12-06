import { useEffect, useMemo, useState } from 'react';
import { goalStates } from '../engine/progress';
import { redactionKeys } from '../engine/redaction';
import { inHand, markRevealsSeen, useGame } from '../store/session';
import { Icon } from '../ui/Icon';
import { RedactedText } from '../ui/Redacted';

/** Left column: what happened, what to find out, and the story so far (redacted). */
export function Mission({ onSolve }: { onSolve: (questionId?: string) => void }) {
  const def = useGame((s) => s.def)!;
  const session = useGame((s) => s.session)!;
  const established = useMemo(() => new Set(session.established), [session.established]);
  const goals = useMemo(() => goalStates(def, inHand(def, session)), [def, session]);
  const keys = useMemo(() => redactionKeys(def.findings), [def.findings]);
  const fresh = keys.filter((k) => established.has(k) && !session.revealedSeen.includes(k));
  const [animating, setAnimating] = useState<Set<string>>(new Set());

  // Play each lift once, then remember it.
  useEffect(() => {
    if (!fresh.length) return;
    setAnimating(new Set(fresh));
    const t = setTimeout(() => markRevealsSeen(fresh), 1500);
    return () => clearTimeout(t);
  }, [fresh.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const lifted = keys.filter((k) => established.has(k)).length;

  return (
    <aside className="panel mission">
      <section className="mission-block">
        <h3 className="block-title">Your mission</h3>
        <p className="briefing">{def.briefing}</p>
      </section>

      <section className="mission-block">
        <h3 className="block-title">Find out</h3>
        <ul className="goals">
          {def.questions.map((q) => (
            <li key={q.id}>
              <button className={`goal goal-${goals[q.id]}`} onClick={() => onSolve(q.id)} title={q.prompt}>
                <span className="goal-dot">{goals[q.id] === 'ready' ? <Icon name="check" size={13} /> : null}</span>
                <span className="goal-short">{q.short}</span>
                <span className="goal-text">{q.prompt}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="tiny muted">A tick means you have the proof to answer it.</p>
      </section>

      <section className="mission-block story">
        <h3 className="block-title">
          The story <span className="muted">{lifted}/{keys.length}</span>
        </h3>
        <div className="story-bar">
          <span style={{ width: `${(lifted / keys.length) * 100}%` }} />
        </div>
        <p className="story-text">
          <RedactedText src={def.findings} revealed={established} fresh={animating} />
        </p>
      </section>
    </aside>
  );
}
