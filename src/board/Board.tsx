import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Connection,
  type XYPosition,
} from '@xyflow/react';
import { useCallback, useEffect, useState, type DragEvent } from 'react';
import { useGame, type BoardEdge, type BoardNode } from '../store/session';
import { edgeTypes } from './LinkEdge';
import { nodeTypes } from './nodes';

export const DRAG_MIME = 'application/x-open-verdict';

/** Flow-space point at the centre of the visible board, with a little jitter. */
export function useBoardCenter() {
  const rf = useReactFlow();
  return useCallback((): XYPosition => {
    const el = document.querySelector('.board');
    const r = el?.getBoundingClientRect();
    const p = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
    const f = rf.screenToFlowPosition(p);
    return { x: f.x - 110 + (Math.random() - 0.5) * 120, y: f.y - 50 + (Math.random() - 0.5) * 120 };
  }, [rf]);
}

export function Board() {
  const nodes = useGame((s) => s.session?.nodes ?? []);
  const edges = useGame((s) => s.session?.edges ?? []);
  const viewport = useGame((s) => s.session?.viewport ?? null);
  const { onNodesChange, onEdgesChange, link, pin, addNote, select, setViewport } = useGame.getState();
  const rf = useReactFlow();
  const center = useBoardCenter();
  const selected = nodes.filter((n) => n.selected);
  // Decide once, at mount: fit only a restored board that has no saved viewport.
  const [fitOnMount] = useState(() => !viewport && nodes.length > 0);

  const onConnect = useCallback((c: Connection) => {
    if (c.source && c.target && c.source !== c.target) link([c.source, c.target]);
  }, [link]);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData(DRAG_MIME);
      if (!raw) return;
      const { kind, refId } = JSON.parse(raw) as { kind: 'evidence' | 'person'; refId: string };
      const p = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
      pin(kind, refId, { x: p.x - 110, y: p.y - 30 });
    },
    [rf, pin],
  );

  return (
    <div className="board" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
      <ReactFlow<BoardNode, BoardEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, n) => select(n.id)}
        onEdgeClick={(_, e) => {
          if (e.data?.message) useGame.setState({ lastFeedback: { id: Date.now(), kind: e.data.status === 'partial' ? 'partial' : 'unsupported', title: e.data.status === 'partial' ? 'Something here' : 'Your link', text: e.data.message } });
        }}
        onMoveEnd={(_, v) => setViewport(v)}
        connectionMode={ConnectionMode.Loose}
        defaultViewport={viewport ?? { x: 40, y: 40, zoom: 0.85 }}
        fitView={fitOnMount}
        fitViewOptions={{ maxZoom: 1, padding: 0.2 }}
        minZoom={0.15}
        maxZoom={2}
        multiSelectionKeyCode={['Shift', 'Control', 'Meta']}
        selectionKeyCode="Shift"
        deleteKeyCode={['Backspace', 'Delete']}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={28} size={1.2} className="board-bg" />
        <Controls showInteractive={false} position="bottom-left" />
        <MiniMap pannable zoomable position="bottom-right" className="minimap" nodeClassName={(n) => `mm-${n.type}`} />
      </ReactFlow>

      <div className="board-toolbar">
        <button className="btn" onClick={() => addNote('note', center())}>
          + Note
        </button>
        <button className="btn" onClick={() => addNote('hypothesis', center())}>
          + Hypothesis
        </button>
        <button
          className="btn btn-accent"
          disabled={selected.length < 2}
          onClick={() => link(selected.map((n) => n.id))}
          title="Select two or more items (Shift-click or Shift-drag), then link them"
        >
          Link selected{selected.length >= 2 ? ` (${selected.length})` : ''}
        </button>
      </div>

      {nodes.length === 0 && (
        <div className="board-empty">
          <p className="board-empty-title">The board is empty.</p>
          <p>Drag evidence and people from the case file, or press “Pin”.</p>
          <p>Draw a thread between two items to test a connection.</p>
        </div>
      )}
      <FeedbackToast />
    </div>
  );
}

function FeedbackToast() {
  const f = useGame((s) => s.lastFeedback);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!f) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), f.kind === 'partial' || f.kind === 'unsupported' ? 6000 : 7000);
    return () => clearTimeout(t);
  }, [f]);
  if (!f) return null;
  return (
    <div key={f.id} className={`toast toast-${f.kind}${visible ? ' is-visible' : ''}`} role="status" onClick={() => setVisible(false)}>
      <div className="toast-title">{f.title}</div>
      <div className="toast-text">{f.text}</div>
    </div>
  );
}
