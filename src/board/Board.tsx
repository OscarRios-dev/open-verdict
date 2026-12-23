import { Background, BackgroundVariant, Controls, NodeChangeset, ReactFlow, useReactFlow, type XYPosition } from '@xyflow/react';
import { useEffect, useRef } from 'react';
import { useGame, type BoardEdge, type BoardNode } from '../store/session';
import { LinkEdge } from './LinkEdge';
import { EvidenceNode, DeductionNode } from './nodes';
const edgeTypes = { link: LinkEdge };
const nodeTypes = { evidence: EvidenceNode, deduction: DeductionNode };

// Room for the notification on top and the help pill at the bottom.
const FIT_PADDING = { top: '100px', bottom: '80px', x: '40px' } as const;

/**
 * The clue board. Two ways to connect, both obvious to a child:
 *  - tap a card, then tap another card;
 *  - drag a card and drop it on another card.
 */
export function Board() {
  const nodes = useGame((s) => s.session?.nodes ?? []);
  const edges = useGame((s) => s.session?.edges ?? []);
  const pending = useGame((s) => s.pending);
  const def = useGame((s) => s.def)!;
  const { onNodesChange, onEdgesChange, tapCard, clearPending, link } = useGame.getState();
  const rf = useReactFlow<BoardNode, BoardEdge>();
  const dragStart = useRef<XYPosition | null>(null);

  // Whenever a card appears, re-frame the board so nothing new is ever off-screen.
  const count = nodes.length;
  const seen = useRef(count);
  useEffect(() => {
    if (count === seen.current) return;
    seen.current = count;
    const t = setTimeout(() => rf.fitView({ maxZoom: 1, padding: FIT_PADDING, duration: 500 }), 250);
    return () => clearTimeout(t);
  }, [count, rf]);

  const pendingTitle = (() => {
    if (!pending) return '';
    const ref = pending.split(':')[1];
    return def.evidence.find((e) => e.id === ref)?.title ?? def.truth.deductions.find((d) => d.id === ref)?.title ?? '';
  })();

  return (
    <div className="board">
      <ReactFlow<BoardNode, BoardEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, n) => tapCard(n.id)}
        onPaneClick={() => clearPending()}
        onNodeDragStart={(_, n) => {
          dragStart.current = { ...n.position };
        }}
        onNodeDragStop={(_, n) => {
          const target = rf.getIntersectingNodes(n).find((o) => o.id !== n.id);
          if (!target) return;
          link([n.id, target.id]);
          // Put the dragged card back where it came from so cards never pile up.
          const back = dragStart.current;
          if (back) onNodesChange(new NodeChangeset<BoardNode>([{ id: n.id, type: 'position', position: back }]));
        }}
        nodesConnectable={false}
        elementsSelectable={false}
        zoomOnDoubleClick={false}
        deleteKeyCode={null}
        fitView
        fitViewOptions={{ maxZoom: 1, padding: FIT_PADDING }}
        minZoom={0.3}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={28} size={1.2} className="board-bg" />
        <Controls showInteractive={false} position="bottom-left" />
      </ReactFlow>

      <div className={`board-help${pending ? ' is-pending' : ''}`}>
        {pending ? (
          <>
            Now tap another card to connect it with <b>{pendingTitle}</b>.{' '}
            <button className="link-btn" onClick={() => clearPending()}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <b>Tap two cards</b> to connect them, or <b>drag one onto another</b>.
          </>
        )}
      </div>
    </div>
  );
}
