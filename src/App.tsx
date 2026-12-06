import { ReactFlowProvider } from '@xyflow/react';
import { useEffect, useState } from 'react';
import { Board } from './board/Board';
import { CASES } from './cases';
import { CaseFile } from './dossier/CaseFile';
import { Inspector } from './dossier/Inspector';
import type { CaseDefinition } from './engine/types';
import { ResolutionView } from './resolution/ResolutionView';
import { clearSession, loadSession } from './store/persistence';
import { useGame, type Session } from './store/session';

export default function App() {
  const def = useGame((s) => s.def);
  return def ? <Game /> : <Desk />;
}

function Desk() {
  const [saved, setSaved] = useState<Record<string, Session | null>>({});
  useEffect(() => {
    Promise.all(CASES.map(async (c) => [c.id, await loadSession(c.id)] as const)).then((rows) =>
      setSaved(Object.fromEntries(rows)),
    );
  }, []);

  const open = (c: CaseDefinition, fresh = false) => useGame.getState().open(c, fresh);

  return (
    <main className="desk">
      <header className="desk-head">
        <h1 className="wordmark">
          Open <span className="wordmark-bar">Verdict</span>
        </h1>
        <p className="desk-sub">Every file is redacted. Every bar you lift is the truth coming out.</p>
      </header>
      <section className="case-grid">
        {CASES.map((c) => {
          const s = saved[c.id];
          const status = s?.report ? 'Closed' : s && (s.nodes.length || s.established.length) ? 'In progress' : 'New';
          return (
            <article key={c.id} className="folder">
              <div className="folder-tab">{c.id.toUpperCase()}</div>
              <div className="folder-body">
                <div className="file-meta">
                  <span>{c.category}</span>
                  <span>{'●'.repeat(c.difficulty)}{'○'.repeat(5 - c.difficulty)}</span>
                  <span>~{c.estimatedMinutes} min</span>
                  <span className={`status status-${status.replace(' ', '-').toLowerCase()}`}>{status}</span>
                </div>
                <h2 className="folder-title">{c.title}</h2>
                <p className="typed">{c.tagline}</p>
                <div className="sheet-actions">
                  <button className="btn btn-accent" onClick={() => open(c)}>
                    {status === 'New' ? 'Open the file' : 'Continue'}
                  </button>
                  {status !== 'New' && (
                    <button
                      className="btn"
                      onClick={async () => {
                        await clearSession(c.id);
                        open(c, true);
                      }}
                    >
                      Start over
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
      <footer className="desk-foot muted">Prototype · Phase 1 · progress is saved in this browser</footer>
    </main>
  );
}

function Game() {
  const def = useGame((s) => s.def)!;
  const established = useGame((s) => s.session?.established.length ?? 0);
  const closed = useGame((s) => !!s.session?.report);
  const [resolving, setResolving] = useState(false);

  return (
    <ReactFlowProvider>
      <div className="game">
        <header className="topbar">
          <button className="wordmark wordmark-small" onClick={() => useGame.getState().close()} title="Back to the desk">
            Open <span className="wordmark-bar">Verdict</span>
          </button>
          <div className="topbar-case">
            <span className="topbar-id">{def.id.toUpperCase()}</span>
            <span className="topbar-title">{def.title}</span>
            {closed && <span className="mini-stamp">Closed</span>}
          </div>
          <div className="topbar-stats">
            {established} / {def.truth.deductions.length} deductions
          </div>
          <button className="btn btn-accent" onClick={() => setResolving(true)}>
            Solve the case
          </button>
        </header>
        <CaseFile />
        <Board />
        <Inspector />
        {resolving && <ResolutionView onClose={() => setResolving(false)} />}
      </div>
    </ReactFlowProvider>
  );
}
