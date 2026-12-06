import {
  type Edge,
  type EdgeChangeset,
  type Node,
  type NodeChangeset,
  type Viewport,
  type XYPosition,
} from '@xyflow/react';
import { create } from 'zustand';
import { availableEvidence, evaluateLink } from '../engine/deduction';
import { gradeResolution, type PlayerAnswer, type ResolutionReport } from '../engine/resolution';
import type { CaseDefinition } from '../engine/types';
import { loadSession, saveSession } from './persistence';

export type BoardKind = 'evidence' | 'person' | 'deduction' | 'note' | 'hypothesis';
export type HypothesisStatus = 'provisional' | 'supported' | 'contradicted' | 'discarded';

export type BoardNodeData = {
  kind: BoardKind;
  /** Evidence / person / deduction id from the case definition. Notes use their own id. */
  refId: string;
  text?: string;
  status?: HypothesisStatus;
  /** Just created: plays the un-redaction animation once. */
  fresh?: boolean;
};
export type BoardNode = Node<BoardNodeData>;

export type LinkStatus = 'derived' | 'partial' | 'unsupported';
export type LinkEdgeData = { status: LinkStatus; message?: string };
export type BoardEdge = Edge<LinkEdgeData>;

export type FeedbackKind = 'confirmed' | 'contradiction' | 'master' | 'partial' | 'unsupported' | 'known' | 'info';
export interface Feedback {
  id: number;
  kind: FeedbackKind;
  title: string;
  text: string;
}

export interface Session {
  schema: 1;
  caseId: string;
  caseVersion: number;
  nodes: BoardNode[];
  edges: BoardEdge[];
  established: string[];
  firedRules: string[];
  /** Evidence the player has opened at least once (the rest shows as NEW). */
  seen: string[];
  /** Redaction keys whose reveal animation has played in the Findings sheet. */
  revealedSeen: string[];
  viewport: Viewport | null;
  answers: Record<string, PlayerAnswer>;
  report: ResolutionReport | null;
  log: Feedback[];
  stats: { links: number; unsupported: number; startedAt: number; closedAt: number | null };
}

interface Store {
  def: CaseDefinition | null;
  session: Session | null;
  selectedId: string | null;
  lastFeedback: Feedback | null;
  open(def: CaseDefinition, fresh?: boolean): Promise<void>;
  close(): void;
  onNodesChange(changes: NodeChangeset<BoardNode>): void;
  onEdgesChange(changes: EdgeChangeset<BoardEdge>): void;
  setViewport(v: Viewport): void;
  select(id: string | null): void;
  markSeen(evidenceId: string): void;
  markRevealsSeen(keys: string[]): void;
  pin(kind: 'evidence' | 'person', refId: string, at: XYPosition): void;
  addNote(kind: 'note' | 'hypothesis', at: XYPosition): void;
  updateNode(id: string, patch: Partial<BoardNodeData>): void;
  link(nodeIds: string[]): void;
  setAnswer(questionId: string, answer: PlayerAnswer): void;
  submit(): ResolutionReport | null;
  reopen(): void;
}

let feedbackSeq = Date.now();

function newSession(def: CaseDefinition): Session {
  return {
    schema: 1,
    caseId: def.id,
    caseVersion: def.version,
    nodes: [],
    edges: [],
    established: [],
    firedRules: [],
    seen: [],
    revealedSeen: [],
    viewport: null,
    answers: {},
    report: null,
    log: [],
    stats: { links: 0, unsupported: 0, startedAt: Date.now(), closedAt: null },
  };
}

const size = (n: BoardNode) => ({ w: n.measured?.width ?? 230, h: n.measured?.height ?? 120 });

/** First position near `want` where a 260×130 card does not overlap anything on the board. */
export function freeSpot(nodes: BoardNode[], want: XYPosition): XYPosition {
  const W = 260;
  const H = 130;
  const clear = (x: number, y: number) =>
    nodes.every((n) => {
      const { w, h } = size(n);
      return x + W < n.position.x - 16 || x > n.position.x + w + 16 || y + H < n.position.y - 16 || y > n.position.y + h + 16;
    });
  for (let ring = 0; ring < 40; ring++) {
    const step = 60 * ring;
    const candidates = ring === 0
      ? [want]
      : [
          { x: want.x, y: want.y + step },
          { x: want.x + step, y: want.y },
          { x: want.x - step, y: want.y },
          { x: want.x + step, y: want.y + step },
          { x: want.x - step, y: want.y + step },
          { x: want.x, y: want.y - step },
        ];
    const hit = candidates.find((c) => clear(c.x, c.y));
    if (hit) return hit;
  }
  return want;
}

export const boardNodeId = (kind: BoardKind, refId: string) => `${kind}:${refId}`;

export const useGame = create<Store>()((set, get) => {
  const patch = (fn: (s: Session) => Partial<Session>) => {
    const s = get().session;
    if (!s) return;
    const next = { ...s, ...fn(s) };
    set({ session: next });
    saveSession(next);
  };

  const feedback = (kind: FeedbackKind, title: string, text: string): Feedback => {
    const f = { id: ++feedbackSeq, kind, title, text };
    set({ lastFeedback: f });
    return f;
  };

  return {
    def: null,
    session: null,
    selectedId: null,
    lastFeedback: null,

    async open(def, fresh = false) {
      const saved = fresh ? null : await loadSession(def.id);
      const session = saved && saved.caseVersion === def.version ? saved : newSession(def);
      set({ def, session, selectedId: null, lastFeedback: null });
      saveSession(session);
    },

    close() {
      set({ def: null, session: null, selectedId: null, lastFeedback: null });
    },

    onNodesChange(changes) {
      // Established deductions cannot be removed from the board.
      for (const c of changes.getByType('remove')) if (c.id.startsWith('deduction:')) changes.remove(c);
      patch((s) => ({ nodes: changes.applyTo(s.nodes) }));
      const sel = get().session?.nodes.filter((n) => n.selected) ?? [];
      if (sel.length === 1) set({ selectedId: sel[0].id });
    },

    onEdgesChange(changes) {
      patch((s) => ({ edges: changes.applyTo(s.edges) }));
    },

    setViewport(v) {
      patch(() => ({ viewport: v }));
    },

    select(id) {
      set({ selectedId: id });
    },

    markSeen(evidenceId) {
      const s = get().session;
      if (!s || s.seen.includes(evidenceId)) return;
      patch((x) => ({ seen: [...x.seen, evidenceId] }));
    },

    markRevealsSeen(keys) {
      const s = get().session;
      if (!s) return;
      const add = keys.filter((k) => !s.revealedSeen.includes(k));
      if (add.length) patch((x) => ({ revealedSeen: [...x.revealedSeen, ...add] }));
    },

    pin(kind, refId, at) {
      const id = boardNodeId(kind, refId);
      const s = get().session;
      if (!s) return;
      if (s.nodes.some((n) => n.id === id)) {
        set({ selectedId: id });
        return;
      }
      const node: BoardNode = { id, type: kind, position: freeSpot(s.nodes, at), data: { kind, refId } };
      patch((x) => ({ nodes: [...x.nodes, node] }));
      set({ selectedId: id });
      if (kind === 'evidence') get().markSeen(refId);
    },

    addNote(kind, at) {
      const refId = `${kind}-${Date.now().toString(36)}`;
      const node: BoardNode = {
        id: boardNodeId(kind, refId),
        type: kind,
        position: at,
        data: { kind, refId, text: '', status: kind === 'hypothesis' ? 'provisional' : undefined },
      };
      patch((x) => ({ nodes: [...x.nodes, node] }));
    },

    updateNode(id, p) {
      patch((x) => ({ nodes: x.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...p } } : n)) }));
    },

    link(nodeIds) {
      const { def, session } = get();
      if (!def || !session) return;
      const nodes = nodeIds
        .map((id) => session.nodes.find((n) => n.id === id))
        .filter((n): n is BoardNode => !!n);
      if (nodes.some((n) => n.data.kind === 'note' || n.data.kind === 'hypothesis')) {
        // Personal links: kept on the board, never evaluated.
        if (nodes.length === 2) addPlayerEdge(nodes[0].id, nodes[1].id, 'unsupported', 'Personal link');
        return;
      }
      const refs = nodes.map((n) => n.data.refId);
      const established = new Set(session.established);
      const out = evaluateLink(def, refs, established);
      patch((s) => ({ stats: { ...s.stats, links: s.stats.links + 1 } }));

      switch (out.kind) {
        case 'confirmed':
        case 'contradiction': {
          const d = out.deduction;
          const id = boardNodeId('deduction', d.id);
          const cx = nodes.reduce((a, n) => a + n.position.x, 0) / nodes.length;
          const maxY = Math.max(...nodes.map((n) => n.position.y));
          const node: BoardNode = {
            id,
            type: 'deduction',
            position: freeSpot(session.nodes, { x: cx + 10, y: maxY + 170 }),
            data: { kind: 'deduction', refId: d.id, fresh: true },
            deletable: false,
          };
          const derived: BoardEdge[] = nodes.map((n) => ({
            id: `derived:${n.id}->${id}:${out.rule.id}`,
            source: n.id,
            target: id,
            type: 'link',
            deletable: false,
            data: { status: 'derived' },
          }));
          patch((s) => {
            const fired = s.firedRules.includes(out.rule.id) ? s.firedRules : [...s.firedRules, out.rule.id];
            const unlockedNow = (out.rule.unlocks ?? []).filter(
              (u) => !availableEvidence(def, new Set(s.firedRules)).has(u),
            );
            const kind: FeedbackKind = d.tier === 'master' ? 'master' : out.kind;
            const label =
              d.tier === 'master' ? 'Master clue' : out.kind === 'contradiction' ? 'Contradiction' : 'Deduction';
            const extra = unlockedNow.length
              ? ` New material: ${unlockedNow.map((u) => def.evidence.find((e) => e.id === u)?.title).join(', ')}.`
              : '';
            const f = feedback(kind, `${label}: ${d.title}`, out.rule.feedback + extra);
            // Drop any earlier player edge between exactly these two nodes.
            const pair = nodes.length === 2 ? new Set(nodes.map((n) => n.id)) : null;
            const edges = s.edges.filter(
              (e) => !(pair && e.data?.status !== 'derived' && pair.has(e.source) && pair.has(e.target)),
            );
            return {
              established: s.established.includes(d.id) ? s.established : [...s.established, d.id],
              firedRules: fired,
              nodes: s.nodes.some((n) => n.id === id) ? s.nodes : [...s.nodes.map((n) => ({ ...n, selected: false })), node],
              edges: [...edges, ...derived.filter((e) => !edges.some((x) => x.id === e.id))],
              log: [f, ...s.log].slice(0, 60),
            };
          });
          set({ selectedId: id });
          break;
        }
        case 'known':
          feedback('known', 'Already established', `You have already concluded: ${out.deduction.title}.`);
          break;
        case 'partial': {
          const f = feedback('partial', 'Something here', out.text);
          if (nodes.length === 2) addPlayerEdge(nodes[0].id, nodes[1].id, 'partial', out.text);
          patch((s) => ({ log: [f, ...s.log].slice(0, 60) }));
          break;
        }
        case 'unsupported': {
          feedback('unsupported', 'Not supported', out.text);
          if (nodes.length === 2) addPlayerEdge(nodes[0].id, nodes[1].id, 'unsupported', out.text);
          patch((s) => ({ stats: { ...s.stats, unsupported: s.stats.unsupported + 1 } }));
          break;
        }
        case 'invalid':
          feedback('info', 'Link', out.text);
          break;
      }
    },

    setAnswer(questionId, answer) {
      patch((s) => ({ answers: { ...s.answers, [questionId]: answer } }));
    },

    submit() {
      const { def, session } = get();
      if (!def || !session) return null;
      const report = gradeResolution(def, session.answers, new Set(session.established));
      patch((s) => ({ report, stats: { ...s.stats, closedAt: Date.now() } }));
      return report;
    },

    reopen() {
      patch((s) => ({ report: null, stats: { ...s.stats, closedAt: null } }));
    },
  };

  function addPlayerEdge(a: string, b: string, status: LinkStatus, message: string) {
    const id = `link:${[a, b].sort().join('|')}`;
    patch((s) => ({
      edges: [
        ...s.edges.filter((e) => e.id !== id),
        { id, source: a, target: b, type: 'link', data: { status, message } },
      ],
    }));
  }
});
