import { ReactFlowProvider } from '@xyflow/react';
import { useEffect, useState } from 'react';
import { Board } from './board/Board';
import { CASES } from './cases';
import { Mission } from './dossier/Mission';
import { Reader } from './dossier/Reader';
import type { CaseDefinition } from './engine/types';
import { ResolutionView } from './resolution/ResolutionView';
import { SceneView } from './scenes/SceneView';
import { clearSession, loadSession } from './store/persistence';
import { useGame, type Session } from './store/session';
import { Icon } from './ui/Icon';
import { Toast } from './ui/Toast';

export default function App() {
  const def = useGame((s) => s.def);
  return def ? <Game /> : <Desk />;
}

function Desk() {
  const [saved, setSaved] = useState<Record<string, Session | null>>({});
  useEffect(() => {
    Promise.all(CASES.map(async (c) => [c.id, await loadSession(c.id)] as const)).then((rows) => setSaved(Object.fromEntries(rows)));
  }, []);
  const open = (c: CaseDefinition, fresh = false) => useGame.getState().open(c, fresh);

  return (
    <main className="desk">
      <header className="desk-head">
        <h1 className="wordmark">
          Open <span className="wordmark-bar">Verdict</span>
        </h1>
        <p className="desk-sub">Search for clues. Connect them. Lift the black bars and catch the culprit.</p>
      </header>
      <ol className="how">
        <li>
          <Icon name="search" size={26} />
          <b>Search</b> places and click things to find clues.
        </li>
        <li>
          <Icon name="board" size={26} />
          <b>Connect</b> two clues that belong together.
        </li>
        <li>
          <Icon name="star" size={26} />
          <b>Solve</b>: say who did it and show your proof.
        </li>
      </ol>
      <section className="case-grid">
        {CASES.map((c) => {
          const s = saved[c.id];
          const status = s?.report ? 'Closed' : s && s.found.length > 1 ? 'In progress' : 'New';
          return (
            <article key={c.id} className="folder">
              <div className="folder-tab">{c.id.toUpperCase()}</div>
              <div className="folder-body">
                <div className="file-meta">
                  <span>{c.category}</span>
                  <span>
                    {'●'.repeat(c.difficulty)}
                    {'○'.repeat(5 - c.difficulty)}
                  </span>
                  <span>~{c.estimatedMinutes} min</span>
                  <span className={`status status-${status.replace(' ', '-').toLowerCase()}`}>{status}</span>
                </div>
                <h2 className="folder-title">{c.title}</h2>
                <p className="typed">{c.tagline}</p>
                <div className="sheet-actions">
                  <button className="btn btn-accent btn-big" onClick={() => open(c)}>
                    {status === 'New' ? 'Start the case' : 'Continue'}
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
      <footer className="desk-foot muted">Prototype · progress is saved in this browser</footer>
    </main>
  );
}

function Game() {
  const def = useGame((s) => s.def)!;
  const view = useGame((s) => s.view);
  const unseen = useGame((s) => s.unseenOnBoard);
  const hintsUsed = useGame((s) => s.session?.hintsUsed ?? 0);
  const closed = useGame((s) => !!s.session?.report);
  const cards = useGame((s) => s.session?.nodes.length ?? 0);
  const { setView, askHint } = useGame.getState();
  const [solving, setSolving] = useState<{ at?: string } | null>(null);

  return (
    <ReactFlowProvider>
      <div className="game">
        <header className="topbar">
          <button className="wordmark wordmark-small" onClick={() => useGame.getState().close()} title="Back to the cases">
            Open <span className="wordmark-bar">Verdict</span>
          </button>
          <div className="topbar-case">
            <span className="topbar-title">{def.title}</span>
            {closed && <span className="mini-stamp">Closed</span>}
          </div>
          <nav className="modes">
            <button className={`mode${view === 'search' ? ' is-on' : ''}`} onClick={() => setView('search')}>
              <Icon name="search" size={18} /> Search
            </button>
            <button className={`mode${view === 'board' ? ' is-on' : ''}`} onClick={() => setView('board')}>
              <Icon name="board" size={18} /> Clue board <span className="count">{cards}</span>
              {unseen > 0 && <span className="badge">+{unseen}</span>}
            </button>
          </nav>
          <button className="btn btn-hint" onClick={() => askHint()} title="Stuck? Get a hint">
            <Icon name="bulb" size={18} /> Hint <span className="muted">{Math.max(0, def.hints - hintsUsed)}</span>
          </button>
          <button className="btn btn-accent" onClick={() => setSolving({})}>
            Solve the case
          </button>
        </header>
        <Mission onSolve={(at) => setSolving({ at })} />
        <main className="stage">{view === 'search' ? <SceneView /> : <Board />}</main>
        <Toast />
        <Reader />
        {solving && <ResolutionView startAt={solving.at} onClose={() => setSolving(null)} />}
      </div>
    </ReactFlowProvider>
  );
}
