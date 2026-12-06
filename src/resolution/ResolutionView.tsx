import { useMemo, useState } from 'react';
import { availableEvidence } from '../engine/deduction';
import type { CaseResult } from '../engine/resolution';
import { useGame } from '../store/session';
import { itemTitle } from '../ui/lookup';

const RESULT_TEXT: Record<CaseResult, { stamp: string; line: string }> = {
  correct: { stamp: 'Case closed', line: 'Every answer stands on evidence.' },
  partial: { stamp: 'Case closed', line: 'You named the right person, but parts of the account are weak or missing.' },
  incomplete: { stamp: 'Unproven', line: 'Your answer may be right, but nothing you attached proves it.' },
  incorrect: { stamp: 'Unresolved', line: 'The file does not support your conclusion.' },
};

const GRADE_TEXT = { proven: 'Proven', unproven: 'Right, but unproven', wrong: 'Wrong', blank: 'Not answered' } as const;

export function ResolutionView({ onClose }: { onClose: () => void }) {
  const def = useGame((s) => s.def)!;
  const session = useGame((s) => s.session)!;
  const { setAnswer, submit, reopen } = useGame.getState();
  const [showTruth, setShowTruth] = useState(false);
  const report = session.report;

  const proofPool = useMemo(() => {
    const avail = availableEvidence(def, new Set(session.firedRules));
    return [
      ...session.established.map((id) => ({ id, label: itemTitle(def, id), kind: 'deduction' })),
      ...def.evidence.filter((e) => avail.has(e.id)).map((e) => ({ id: e.id, label: e.title, kind: 'evidence' })),
    ];
  }, [def, session.established, session.firedRules]);

  const answered = def.questions.filter((q) => (session.answers[q.id]?.choice.length ?? 0) > 0).length;

  if (report) {
    const r = RESULT_TEXT[report.result];
    const solved = report.result === 'correct' || report.result === 'partial';
    return (
      <div className="overlay">
        <div className="sheet resolution-report">
          <div className={`big-stamp big-stamp-${solved ? 'closed' : 'open'}`}>{r.stamp}</div>
          <h1 className="sheet-title">{def.title}</h1>
          <p className="typed">{r.line}</p>
          <div className="scoreline">
            <div>
              <span className="score">{report.score}</span>
              <span className="score-label">Score</span>
            </div>
            <div>
              <span className="score">{Math.round(report.insight * 100)}%</span>
              <span className="score-label">Deductions found</span>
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
              <div className="file-meta">
                <span>What really happened</span>
              </div>
              <p className="typed">{def.truth.solution}</p>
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
                Reveal the truth
              </button>
            )}
            {solved && (
              <button className="btn" onClick={() => { reopen(); }}>
                Revise my answers
              </button>
            )}
            <button className="btn" onClick={onClose}>
              Back to the board
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay">
      <div className="sheet">
        <div className="sheet-head">
          <h1 className="sheet-title">Case resolution</h1>
          <button className="btn btn-small" onClick={onClose}>
            Back to the board
          </button>
        </div>
        <p className="muted">
          Answer each question and attach the evidence or deductions that prove it. An answer without proof only counts in part.
        </p>

        {def.questions.map((q, i) => {
          const a = session.answers[q.id] ?? { choice: [], proof: [] };
          const toggleChoice = (id: string) => {
            const choice = q.kind === 'single' ? [id] : a.choice.includes(id) ? a.choice.filter((x) => x !== id) : [...a.choice, id];
            setAnswer(q.id, { ...a, choice });
          };
          const toggleProof = (id: string) =>
            setAnswer(q.id, { ...a, proof: a.proof.includes(id) ? a.proof.filter((x) => x !== id) : [...a.proof, id] });
          return (
            <fieldset key={q.id} className="question">
              <legend>
                <span className="q-num">{String(i + 1).padStart(2, '0')}</span> {q.prompt}
              </legend>
              <div className="options">
                {q.options.map((o) => (
                  <label key={o.id} className={`option${a.choice.includes(o.id) ? ' is-on' : ''}`}>
                    <input
                      type={q.kind === 'single' ? 'radio' : 'checkbox'}
                      name={q.id}
                      checked={a.choice.includes(o.id)}
                      onChange={() => toggleChoice(o.id)}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
              <div className="proof">
                <div className="proof-label">Proof attached ({a.proof.length})</div>
                <div className="chips">
                  {proofPool.map((p) => (
                    <button
                      key={p.id}
                      className={`chip chip-${p.kind}${a.proof.includes(p.id) ? ' is-on' : ''}`}
                      onClick={() => toggleProof(p.id)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>
          );
        })}

        <div className="sheet-actions">
          <span className="muted">
            {answered} / {def.questions.length} answered
          </span>
          <button className="btn btn-accent" disabled={answered === 0} onClick={() => submit()}>
            Submit resolution
          </button>
        </div>
      </div>
    </div>
  );
}
