import { BaseEdge, useInternalNode, type EdgeProps } from '@xyflow/react';
import type { BoardEdge } from '../store/session';

/** Threads run pin to pin (top centre of each card) with a slight sag, like string on a board. */
export function LinkEdge(p: EdgeProps<BoardEdge>) {
  const a = useInternalNode(p.source);
  const b = useInternalNode(p.target);
  if (!a || !b) return null;
  const sx = a.internals.positionAbsolute.x + (a.measured.width ?? 220) / 2;
  const sy = a.internals.positionAbsolute.y;
  const tx = b.internals.positionAbsolute.x + (b.measured.width ?? 220) / 2;
  const ty = b.internals.positionAbsolute.y;
  const dist = Math.hypot(tx - sx, ty - sy);
  const sag = Math.min(70, dist * 0.14);
  const path = `M ${sx} ${sy} Q ${(sx + tx) / 2} ${(sy + ty) / 2 + sag} ${tx} ${ty}`;
  const status = p.data?.status ?? 'unsupported';
  return (
    <BaseEdge
      id={p.id}
      path={path}
      className={`thread thread-${status}${p.selected ? ' is-selected' : ''}`}
      interactionWidth={16}
    />
  );
}

export const edgeTypes = { link: LinkEdge };
