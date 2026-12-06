import { useState } from 'react';
import type { CaseResult } from '../engine/resolution';
import { useGame } from '../store/session';
import { Icon } from '../ui/Icon';
import { Portrait } from '../ui/Portrait';

const RESULT_TEXT: Record<CaseResult, { stamp: string; line: string }> = {
  correct: { stamp: 'Case closed', line: 'Brilliant! Every answer is backed by proof.' },
  partial: { stamp: 'Case closed', line: 'You caught the right person! Some answers were missing proof.' },
  incomplete: { stamp: 'Not proven', line: 'You may be right, but you didn’t show the proof.' },
  incorrect: { stamp: 'Unsolved', line: 'The clues don’t point there. Keep investigating!' },
};
const GRADE_TEXT = { proven: 'Proven', unproven: 'Right, no proof', wrong: 'Wrong', blank: 'Skipped' } as const;

/** One question per screen: pick an answer, then pick the card that proves it. */
export function ResolutionView({ onClose, startAt }: { onClose: () => void; startAt?: string }) {
  const def = useGame((s) => s.def)!;
  const session = useGame((s) => s.session)!;
  const { setAnswer, submit, reopen } = useGame.getState();
  const [step, setStep] = useState(() => Math.max(0, def.questions.findIndex((q) => q.id === startAt)));
  const [showTruth, setShowTruth] = useState(false);
  const report = session.report;

  if (report) {
    const r = RESULT_TEXT[report.result];
    const solved = report.result === 'correct' || report.result === 'partial';
    return (
      <div className="overlay">
        <div className="sheet resolution-report">
          <div className={`big-stamp big-stamp-${solved ? 'closed' : 'open'}`}>{r.stamp}</div>
          <h1 className="sheet-title">{def.title}</h1>
          <p className="report-line">{r.line}</p>
          <div className="scoreline">
            <div>
              <span className="score">{report.score}</span>
              <span className="score-label">Score</span>
            </div>
            <div>
              <span className="score">{Math.round(report.insight * 100)}%</span>
              <span className="score-label">Matches found</span>
            </div>
            <div>
              <span className="score">{session.hintsUsed}</span>
              <span className="score-label">Hints used</span>
            </div>
          </div>
          <ul className="grades">
            {def.questions.map((q) => (
              <li key={q.id} className={`grade grade-${report.perQuestion[q.id]}`}>
                <span>{q.prompt}</span>
                <b>{GRADE_TEXT[report.perQuestion[q.id]]}</b>
              </li>
            ))}
          </ul>
          {(solved || showTruth) && (
            <section className="truth">
              <div className="block-title">What really happened</div>
              <p>{def.truth.solution}</p>
            </section>
          )}
          <div className="sheet-actions">
            {!solved && (
              <button className="btn btn-accent" onClick={() => { reopen(); onClose(); }}>
                Keep investigating
              </button>
            )}
            {!solved && !showTruth && (
              <button className="btn" onClick={() => setShowTruth(true)}>
                Show me the truth
              </button>
            )}
            {solved && (
              <button className="btn" onClick={() => { reopen(); setStep(0); }}>
                Change my answers
              </button>
            )}
            <button className="btn" onClick={onClose}>
              Back to the case
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = def.questions[step];
  const a = session.answers[q.id] ?? { choice: [], proof: [] };
  const last = step === def.questions.length - 1;
  const proofCards = session.established.map((id) => def.truth.deductions.find((d) => d.id === id)!).filter(Boolean);

  const choose = (id: string) => {
    const choice = q.kind === 'single' ? [id] : a.choice.includes(id) ? a.choice.filter((x) => x !== id) : [...a.choice, id];
    setAnswer(q.id, { ...a, choice });
  };
  const toggleProof = (id: string) =>
    setAnswer(q.id, { ...a, proof: a.proof.includes(id) ? a.proof.filter((x) => x !== id) : [...a.proof, id] });

  return (
    <div className="overlay">
      <div className="sheet wizard">
        <div className="sheet-head">
          <div className="steps">
            {def.questions.map((x, i) => (
              <button
                key={x.id}
                className={`step${i === step ? ' is-on' : ''}${(session.answers[x.id]?.choice.length ?? 0) > 0 ? ' is-done' : ''}`}
                onClick={() => setStep(i)}
              >
                {x.short}
              </button>
            ))}
          </div>
          <button className="btn btn-small" onClick={onClose}>
            Close
          </button>
        </div>

        <h2 className="wizard-q">{q.prompt}</h2>
        <div className={`answers${q.options.some((o) => o.person) ? ' answers-people' : ''}`}>
          {q.options.map((o) => {
            const person = o.person ? def.people.find((p) => p.id === o.person) : null;
            return (
              <button key={o.id} className={`answer${a.choice.includes(o.id) ? ' is-on' : ''}`} onClick={() => choose(o.id)}>
                {person && <Portrait look={person.look} size={64} />}
                <span>{o.label}</span>
              </button>
            );
          })}
        </div>

        <h3 className="block-title">
          Show your proof <span className="muted">(tap the match that proves it)</span>
        </h3>
        {proofCards.length === 0 ? (
          <p className="muted">You don’t have any matches yet. Connect clues on the board first.</p>
        ) : (
          <div className="proofs">
            {proofCards.map((d) => (
              <button key={d.id} className={`proof tier-${d.tier}${a.proof.includes(d.id) ? ' is-on' : ''}`} onClick={() => toggleProof(d.id)}>
                <Icon name={d.tier === 'master' ? 'star' : d.tier === 'contradiction' ? 'lie' : 'clue'} size={16} />
                {d.title}
              </button>
            ))}
          </div>
        )}

        <div className="sheet-actions">
          {step > 0 && (
            <button className="btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          {!last && (
            <button className="btn btn-accent" onClick={() => setStep(step + 1)}>
              Next
            </button>
          )}
          {last && (
            <button className="btn btn-accent" onClick={() => submit()}>
              Close the case
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
