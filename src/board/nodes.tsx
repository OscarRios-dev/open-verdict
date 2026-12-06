import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useGame, type BoardNode } from '../store/session';
import { Icon } from '../ui/Icon';
import { Marked } from '../ui/Marked';
import { Redacted } from '../ui/Redacted';

// Hidden anchors: React Flow needs them to draw threads. Players connect by tapping, not dragging handles.
function Anchors() {
  return (
    <>
      <Handle type="target" position={Position.Top} className="anchor" isConnectable={false} />
      <Handle type="source" position={Position.Top} className="anchor" isConnectable={false} />
    </>
  );
}

function useCardState(id: string) {
  const pending = useGame((s) => s.pending);
  const glow = useGame((s) => s.glow.includes(id));
  const shakeAt = useGame((s) => (s.shake?.ids.includes(id) ? s.shake.at : 0));
  const cls = [pending === id ? 'is-pending' : '', pending && pending !== id ? 'is-target' : '', glow ? 'is-glow' : '', shakeAt ? 'is-shake' : '']
    .filter(Boolean)
    .join(' ');
  return { cls, shakeAt };
}

function ReadButton({ refId }: { refId: string }) {
  const openReading = useGame((s) => s.openReading);
  return (
    <button
      className="nodrag card-read"
      title="Read"
      onClick={(e) => {
        e.stopPropagation();
        openReading(refId);
      }}
    >
      <Icon name="eye" size={16} /> Read
    </button>
  );
}

export function EvidenceNode({ id, data }: NodeProps<BoardNode>) {
  const def = useGame((s) => s.def);
  const isNew = useGame((s) => s.freshCards.includes(id));
  const { cls, shakeAt } = useCardState(id);
  const e = def?.evidence.find((x) => x.id === data.refId);
  if (!e) return null;
  return (
    <div key={shakeAt} className={`card card-evidence ${cls}`}>
      <Anchors />
      {isNew && <span className="new-flag">New</span>}
      <div className="card-head">
        <span className="card-icon">
          <Icon name={e.icon} size={20} />
        </span>
        <span className="card-title">{e.title}</span>
      </div>
      <div className="card-fact">
        <Marked text={e.fact} />
      </div>
      <ReadButton refId={e.id} />
    </div>
  );
}

const TIER = {
  deduction: { label: 'Match', icon: 'clue' },
  contradiction: { label: 'Lie caught', icon: 'lie' },
  master: { label: 'Big discovery', icon: 'star' },
} as const;

export function DeductionNode({ id, data }: NodeProps<BoardNode>) {
  const def = useGame((s) => s.def);
  const fresh = useGame((s) => s.freshDeduction === data.refId);
  const { cls, shakeAt } = useCardState(id);
  const d = def?.truth.deductions.find((x) => x.id === data.refId);
  if (!d) return null;
  const t = TIER[d.tier];
  return (
    <div key={shakeAt} className={`card card-deduction tier-${d.tier} ${cls}`}>
      <Anchors />
      <div className="stamp">
        <Icon name={t.icon} size={14} /> {t.label}
      </div>
      <div className="card-title big">
        <Redacted text={d.title} revealed animate={!!fresh} />
      </div>
      <ReadButton refId={d.id} />
    </div>
  );
}

export const nodeTypes = { evidence: EvidenceNode, deduction: DeductionNode };
