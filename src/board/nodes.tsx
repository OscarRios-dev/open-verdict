import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useGame, type BoardNode, type HypothesisStatus } from '../store/session';
import { KIND_LABEL, lookup } from '../ui/lookup';
import { Redacted } from '../ui/Redacted';

function Pins() {
  return (
    <>
      <Handle type="target" position={Position.Left} className="pin pin-in" />
      <Handle type="source" position={Position.Right} className="pin pin-out" />
    </>
  );
}

export function EvidenceNode({ data, selected }: NodeProps<BoardNode>) {
  const def = useGame((s) => s.def);
  const it = def && lookup(def, data.refId);
  if (!it || it.type !== 'evidence') return null;
  const e = it.item;
  return (
    <div className={`card card-evidence kind-${e.kind}${selected ? ' is-selected' : ''}`}>
      <Pins />
      <div className="card-tag">
        {KIND_LABEL[e.kind]}
      </div>
      <div className="card-title">{e.title}</div>
      <div className="card-summary">{e.summary}</div>
    </div>
  );
}

export function PersonNode({ data, selected }: NodeProps<BoardNode>) {
  const def = useGame((s) => s.def);
  const it = def && lookup(def, data.refId);
  if (!it || it.type !== 'person') return null;
  const p = it.item;
  const initials = p.name
    .split(' ')
    .map((w) => w[0])
    .join('');
  return (
    <div className={`card card-person${selected ? ' is-selected' : ''}`}>
      <Pins />
      <div className="mugshot" aria-hidden>
        {initials}
      </div>
      <div>
        <div className="card-tag">Person</div>
        <div className="card-title">{p.name}</div>
        <div className="card-summary">{p.role}</div>
      </div>
    </div>
  );
}

const TIER_LABEL = { deduction: 'Deduction', contradiction: 'Contradiction', master: 'Master clue' } as const;

export function DeductionNode({ data, selected }: NodeProps<BoardNode>) {
  const def = useGame((s) => s.def);
  const it = def && lookup(def, data.refId);
  if (!it || it.type !== 'deduction') return null;
  const d = it.item;
  return (
    <div className={`card card-deduction tier-${d.tier}${selected ? ' is-selected' : ''}${data.fresh ? ' is-fresh' : ''}`}>
      <Pins />
      <div className="stamp">{TIER_LABEL[d.tier]}</div>
      <div className="card-title">
        <Redacted text={d.title} revealed animate={!!data.fresh} />
      </div>
    </div>
  );
}

export function NoteNode({ id, data, selected }: NodeProps<BoardNode>) {
  const update = useGame((s) => s.updateNode);
  return (
    <div className={`card card-note${selected ? ' is-selected' : ''}`}>
      <Pins />
      <div className="card-tag">Note</div>
      <textarea
        className="nodrag nowheel note-input"
        value={data.text ?? ''}
        placeholder="Write a note…"
        onChange={(e) => update(id, { text: e.target.value })}
      />
    </div>
  );
}

const STATUSES: HypothesisStatus[] = ['provisional', 'supported', 'contradicted', 'discarded'];

export function HypothesisNode({ id, data, selected }: NodeProps<BoardNode>) {
  const update = useGame((s) => s.updateNode);
  return (
    <div className={`card card-hypothesis status-${data.status}${selected ? ' is-selected' : ''}`}>
      <Pins />
      <div className="card-tag">
        Hypothesis
        <select
          className="nodrag hyp-status"
          value={data.status}
          onChange={(e) => update(id, { status: e.target.value as HypothesisStatus })}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <textarea
        className="nodrag nowheel note-input"
        value={data.text ?? ''}
        placeholder="My theory is…"
        onChange={(e) => update(id, { text: e.target.value })}
      />
    </div>
  );
}

export const nodeTypes = {
  evidence: EvidenceNode,
  person: PersonNode,
  deduction: DeductionNode,
  note: NoteNode,
  hypothesis: HypothesisNode,
};
