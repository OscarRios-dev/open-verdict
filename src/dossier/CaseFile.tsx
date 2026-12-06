import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { useBoardCenter, DRAG_MIME } from '../board/Board';
import { availableEvidence } from '../engine/deduction';
import { redactionKeys } from '../engine/redaction';
import { boardNodeId, useGame } from '../store/session';
import { KIND_LABEL } from '../ui/lookup';
import { RedactedBar, RedactedText } from '../ui/Redacted';

type Tab = 'briefing' | 'findings' | 'people' | 'evidence';

export function CaseFile() {
  const def = useGame((s) => s.def)!;
  const session = useGame((s) => s.session)!;
  const [tab, setTab] = useState<Tab>('briefing');
  const center = useBoardCenter();
  const { pin, select } = useGame.getState();

  const available = useMemo(() => availableEvidence(def, new Set(session.firedRules)), [def, session.firedRules]);
  const established = useMemo(() => new Set(session.established), [session.established]);
  const onBoard = useMemo(() => new Set(session.nodes.map((n) => n.id)), [session.nodes]);
  const keys = useMemo(() => redactionKeys(def.findings), [def.findings]);
  const newReveals = keys.filter((k) => established.has(k) && !session.revealedSeen.includes(k));
  const newEvidence = def.evidence.filter((e) => available.has(e.id) && !session.seen.includes(e.id)).length;
  const lockedCount = def.evidence.length - available.size;

  const drag = (kind: 'evidence' | 'person', refId: string) => (e: DragEvent) => {
    e.dataTransfer.setData(DRAG_MIME, JSON.stringify({ kind, refId }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="panel casefile">
      <nav className="tabs" role="tablist">
        {(
          [
            ['briefing', 'Briefing', 0],
            ['findings', 'Findings', newReveals.length],
            ['people', 'People', 0],
            ['evidence', 'Evidence', newEvidence],
          ] as const
        ).map(([id, label, badge]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab${tab === id ? ' is-active' : ''}`} onClick={() => setTab(id)}>
            {label}
            {badge > 0 && <span className="badge">{badge}</span>}
          </button>
        ))}
      </nav>

      <div className="panel-body">
        {tab === 'briefing' && (
          <section>
            <div className="file-meta">
              <span>{def.category}</span>
              <span>Difficulty {'●'.repeat(def.difficulty)}{'○'.repeat(5 - def.difficulty)}</span>
              <span>~{def.estimatedMinutes} min</span>
            </div>
            <p className="typed">{def.briefing}</p>
            <p className="aside-note">
              Open <b>Findings</b> to see what the file still hides. Every bar you lift is a step toward closing the case.
            </p>
          </section>
        )}

        {tab === 'findings' && (
          <Findings
            src={def.findings}
            established={established}
            fresh={new Set(newReveals)}
            progress={`${keys.filter((k) => established.has(k)).length} / ${keys.length}`}
          />
        )}

        {tab === 'people' && (
          <ul className="filelist">
            {def.people.map((p) => (
              <li key={p.id} className="fileitem" draggable onDragStart={drag('person', p.id)} onClick={() => select(boardNodeId('person', p.id))}>
                <div className="fileitem-main">
                  <div className="fileitem-title">{p.name}</div>
                  <div className="fileitem-sub">{p.role}</div>
                  <div className="fileitem-desc">{p.description}</div>
                </div>
                <PinButton pinned={onBoard.has(boardNodeId('person', p.id))} onPin={() => pin('person', p.id, center())} />
              </li>
            ))}
          </ul>
        )}

        {tab === 'evidence' && (
          <ul className="filelist">
            {def.evidence
              .filter((e) => available.has(e.id))
              .map((e) => {
                const isNew = !session.seen.includes(e.id);
                return (
                  <li
                    key={e.id}
                    className={`fileitem${isNew ? ' is-new' : ''}`}
                    draggable
                    onDragStart={drag('evidence', e.id)}
                    onClick={() => {
                      select(boardNodeId('evidence', e.id));
                      useGame.getState().markSeen(e.id);
                    }}
                  >
                    <div className="fileitem-main">
                      <div className="fileitem-sub">
                        {KIND_LABEL[e.kind]}
                        {isNew && <span className="new-tag">New</span>}
                      </div>
                      <div className="fileitem-title">{e.title}</div>
                      <div className="fileitem-desc">{e.summary}</div>
                    </div>
                    <PinButton pinned={onBoard.has(boardNodeId('evidence', e.id))} onPin={() => pin('evidence', e.id, center())} />
                  </li>
                );
              })}
            {Array.from({ length: lockedCount }, (_, i) => (
              <li key={`locked-${i}`} className="fileitem is-locked" title="Not yet obtained. Deductions may open new lines of inquiry.">
                <div className="fileitem-main">
                  <div className="fileitem-sub">Withheld</div>
                  <RedactedBar widths={[55, 80, 35]} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

function Findings({
  src,
  established,
  fresh,
  progress,
}: {
  src: string;
  established: ReadonlySet<string>;
  fresh: ReadonlySet<string>;
  progress: string;
}) {
  const markRevealsSeen = useGame((s) => s.markRevealsSeen);
  // Play the reveal once, then remember it has been seen.
  const [animating] = useState(fresh);
  useEffect(() => {
    if (fresh.size) {
      const t = setTimeout(() => markRevealsSeen([...fresh]), 1400);
      return () => clearTimeout(t);
    }
  }, [fresh, markRevealsSeen]);
  return (
    <section className="findings">
      <div className="file-meta">
        <span>Reconstruction of events</span>
        <span>{progress} lifted</span>
      </div>
      <p className="typed findings-text">
        <RedactedText src={src} revealed={established} fresh={animating} />
      </p>
    </section>
  );
}

function PinButton({ pinned, onPin }: { pinned: boolean; onPin: () => void }) {
  return (
    <button
      className={`btn btn-small${pinned ? ' is-pinned' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onPin();
      }}
      title={pinned ? 'Already on the board' : 'Pin to the board'}
    >
      {pinned ? 'On board' : 'Pin'}
    </button>
  );
}
