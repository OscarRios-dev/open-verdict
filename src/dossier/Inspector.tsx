import { useGame } from '../store/session';
import { KIND_LABEL, lookup } from '../ui/lookup';

const TIER_LABEL = { deduction: 'Deduction', contradiction: 'Contradiction', master: 'Master clue' } as const;

export function Inspector() {
  const def = useGame((s) => s.def)!;
  const selectedId = useGame((s) => s.selectedId);
  const log = useGame((s) => s.session?.log ?? []);
  const nodes = useGame((s) => s.session?.nodes ?? []);

  const node = nodes.find((n) => n.id === selectedId);
  const refId = selectedId?.split(':').slice(1).join(':');
  const it = refId ? lookup(def, refId) : null;

  return (
    <aside className="panel inspector">
      <div className="panel-head">Inspector</div>
      <div className="panel-body">
        {!it && !node && <p className="muted">Select an item on the board or in the case file to read it in full.</p>}

        {it?.type === 'evidence' && (
          <article className="doc">
            <div className="doc-tag">{KIND_LABEL[it.item.kind]}</div>
            <h2 className="doc-title">{it.item.title}</h2>
            {it.item.source && <div className="doc-source">{it.item.source}</div>}
            <pre className="doc-body">{it.item.body}</pre>
          </article>
        )}

        {it?.type === 'person' && (
          <article className="doc">
            <div className="doc-tag">Person</div>
            <h2 className="doc-title">{it.item.name}</h2>
            <div className="doc-source">{it.item.role}</div>
            <p className="doc-body">{it.item.description}</p>
          </article>
        )}

        {it?.type === 'deduction' && (
          <article className={`doc doc-deduction tier-${it.item.tier}`}>
            <div className="stamp">{TIER_LABEL[it.item.tier]}</div>
            <h2 className="doc-title">{it.item.title}</h2>
            <p className="doc-body">{it.item.text}</p>
          </article>
        )}

        {!it && node && (
          <article className="doc">
            <div className="doc-tag">{node.data.kind === 'hypothesis' ? `Hypothesis · ${node.data.status}` : 'Note'}</div>
            <p className="doc-body">{node.data.text || <span className="muted">Empty. Type on the card.</span>}</p>
          </article>
        )}
      </div>

      <div className="panel-head">Investigation log</div>
      <ol className="log">
        {log.length === 0 && <li className="muted">Confirmed connections and leads will be recorded here.</li>}
        {log.map((f) => (
          <li key={f.id} className={`log-item log-${f.kind}`}>
            <div className="log-title">{f.title}</div>
            <div className="log-text">{f.text}</div>
          </li>
        ))}
      </ol>
    </aside>
  );
}
