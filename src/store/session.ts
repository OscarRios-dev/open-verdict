import type { Edge, EdgeChangeset, Node, NodeChangeset, XYPosition } from '@xyflow/react';
import { create } from 'zustand';
import { evaluateLink, nextLead } from '../engine/deduction';
import { cluesLeft, openLocations } from '../engine/progress';
import { gradeResolution, type PlayerAnswer, type ResolutionReport } from '../engine/resolution';
import type { CaseDefinition, Evidence } from '../engine/types';
import { saveSession, loadSession } from './persistence';

export type BoardKind = 'evidence' | 'deduction';
export type BoardNodeData = { kind: BoardKind; refId: string };
export type BoardNode = Node<BoardNodeData>;
export type BoardEdge = Edge<{ status: 'derived' }>;

export type FeedbackKind = 'found' | 'confirmed' | 'contradiction' | 'master' | 'partial' | 'unsupported' | 'known' | 'info' | 'hint';
export interface Feedback {
  id: number;
  kind: FeedbackKind;
  title: string;
  text: string;
  /** Extra line, e.g. a new place opened. */
  extra?: string;
}

export type View = 'search' | 'board';

/** Persisted player state for one case. */
export interface Session {
  schema: 2;
  caseId: string;
  caseVersion: number;
  found: string[];
  /** Cards the player has read (the rest show a NEW tag). */
  read: string[];
  established: string[];
  firedRules: string[];
  visited: string[];
  nodes: BoardNode[];
  edges: BoardEdge[];
  revealedSeen: string[];
  hintsUsed: number;
  answers: Record<string, PlayerAnswer>;
  report: ResolutionReport | null;
  log: Feedback[];
  stats: { links: number; misses: number; startedAt: number; closedAt: number | null };
}

/** Transient UI state: never saved. */
interface Ui {
  view: View;
  location: string | null;
  /** First card tapped, waiting for a second one. */
  pending: string | null;
  /** Cards glowing because of a hint. */
  glow: string[];
  /** Cards shaking after a miss; `at` restarts the animation. */
  shake: { ids: string[]; at: number } | null;
  reading: string | null;
  feedback: Feedback | null;
  /** Speech / notice bubble in the scene. */
  bubble: { spot: string; text: string; at: number } | null;
  /** Cards added to the board since the player last looked at it. */
  unseenOnBoard: number;
  /** Deduction that was just established (plays its reveal once). */
  freshDeduction: string | null;
  /** Clue cards found since the player last left the board: they wear a NEW tag. */
  freshCards: string[];
}

interface Store extends Ui {
  def: CaseDefinition | null;
  session: Session | null;
  open(def: CaseDefinition, fresh?: boolean): Promise<void>;
  close(): void;
  setView(v: View): void;
  enterLocation(id: string): void;
  inspectSpot(spot: string): void;
  tapCard(nodeId: string): void;
  clearPending(): void;
  link(nodeIds: string[]): boolean;
  askHint(): void;
  openReading(refId: string | null): void;
  onNodesChange(changes: NodeChangeset<BoardNode>): void;
  onEdgesChange(changes: EdgeChangeset<BoardEdge>): void;
  setAnswer(questionId: string, answer: PlayerAnswer): void;
  submit(): ResolutionReport | null;
  reopen(): void;
}

let seq = Date.now();
const CARD_W = 230;
const CARD_H = 130;

export const nodeIdOf = (kind: BoardKind, refId: string) => `${kind}:${refId}`;

/** First spot near `want` where a card does not overlap anything already on the board. */
export function freeSpot(nodes: BoardNode[], want: XYPosition): XYPosition {
  const clear = (x: number, y: number) =>
    nodes.every((n) => {
      const w = n.measured?.width ?? CARD_W;
      const h = n.measured?.height ?? CARD_H;
      return x + CARD_W < n.position.x - 20 || x > n.position.x + w + 20 || y + CARD_H < n.position.y - 20 || y > n.position.y + h + 20;
    });
  for (let ring = 0; ring < 50; ring++) {
    const s = 70 * ring;
    const c =
      ring === 0
        ? [want]
        : [
            { x: want.x, y: want.y + s },
            { x: want.x + s, y: want.y },
            { x: want.x - s, y: want.y },
            { x: want.x + s, y: want.y + s },
            { x: want.x - s, y: want.y + s },
            { x: want.x, y: want.y - s },
          ];
    const hit = c.find((p) => clear(p.x, p.y));
    if (hit) return hit;
  }
  return want;
}

function evidenceCard(nodes: BoardNode[], e: Evidence, index: number): BoardNode {
  const want = { x: (index % 4) * 260, y: Math.floor(index / 4) * 170 };
  return { id: nodeIdOf('evidence', e.id), type: 'evidence', position: freeSpot(nodes, want), data: { kind: 'evidence', refId: e.id } };
}

function newSession(def: CaseDefinition): Session {
  const start = def.evidence.filter((e) => e.startsOnBoard);
  const nodes: BoardNode[] = [];
  start.forEach((e, i) => nodes.push(evidenceCard(nodes, e, i)));
  return {
    schema: 2,
    caseId: def.id,
    caseVersion: def.version,
    found: start.map((e) => e.id),
    read: [],
    established: [],
    firedRules: [],
    visited: [],
    nodes,
    edges: [],
    revealedSeen: [],
    hintsUsed: 0,
    answers: {},
    report: null,
    log: [],
    stats: { links: 0, misses: 0, startedAt: Date.now(), closedAt: null },
  };
}

const UI_RESET: Ui = {
  view: 'search',
  location: null,
  pending: null,
  glow: [],
  shake: null,
  reading: null,
  feedback: null,
  bubble: null,
  unseenOnBoard: 0,
  freshDeduction: null,
  freshCards: [],
};

/** Everything the player holds: found clues, established deductions, people. */
export function inHand(def: CaseDefinition, s: Session): Set<string> {
  return new Set([...s.found, ...s.established, ...def.people.map((p) => p.id)]);
}

const isDeduction = (def: CaseDefinition, id: string) => def.truth.deductions.some((d) => d.id === id);

export const useGame = create<Store>()((set, get) => {
  const patch = (fn: (s: Session) => Partial<Session>) => {
    const s = get().session;
    if (!s) return;
    const next = { ...s, ...fn(s) };
    set({ session: next });
    saveSession(next);
  };

  const say = (f: Omit<Feedback, 'id'>, log = true) => {
    const fb = { ...f, id: ++seq };
    set({ feedback: fb });
    if (log) patch((s) => ({ log: [fb, ...s.log].slice(0, 80) }));
  };

  const openIds = () => {
    const { def, session } = get();
    return def && session ? new Set(openLocations(def, inHand(def, session)).map((l) => l.id)) : new Set<string>();
  };

  /** Line announcing places that opened since `before`. */
  const newlyOpened = (before: Set<string>) => {
    const def = get().def!;
    const added = [...openIds()].filter((id) => !before.has(id));
    return added.length
      ? `New place to search: ${added.map((id) => def.locations.find((l) => l.id === id)!.name).join(', ')}!`
      : undefined;
  };

  return {
    ...UI_RESET,
    def: null,
    session: null,

    async open(def, fresh = false) {
      const saved = fresh ? null : await loadSession(def.id);
      const session = saved && saved.caseVersion === def.version ? saved : newSession(def);
      const firstOpen = openLocations(def, inHand(def, session))[0]?.id ?? null;
      set({ ...UI_RESET, def, session, location: firstOpen });
      if (firstOpen && !session.visited.includes(firstOpen)) session.visited = [...session.visited, firstOpen];
      saveSession(session);
    },

    close() {
      set({ ...UI_RESET, def: null, session: null });
    },

    setView(view) {
      const leavingBoard = get().view === 'board' && view !== 'board';
      set({ view, pending: null, ...(view === 'board' ? { unseenOnBoard: 0 } : {}), ...(leavingBoard ? { freshCards: [] } : {}) });
    },

    enterLocation(id) {
      const { def, session } = get();
      if (!def || !session || !openIds().has(id)) return;
      set({ location: id, bubble: null, view: 'search' });
      if (!session.visited.includes(id)) patch((s) => ({ visited: [...s.visited, id] }));
    },

    inspectSpot(spot) {
      const { def, session, location } = get();
      if (!def || !session || !location) return;
      const loc = def.locations.find((l) => l.id === location)!;
      const ev = def.evidence.find((e) => e.foundAt?.location === location && e.foundAt.spot === spot);
      if (ev) {
        if (session.found.includes(ev.id)) {
          set({ bubble: { spot, text: `Already on your board: ${ev.title}.`, at: Date.now() } });
          return;
        }
        const before = openIds();
        patch((s) => {
          const nodes = [...s.nodes];
          nodes.push(evidenceCard(nodes, ev, s.found.length));
          return { found: [...s.found, ev.id], nodes };
        });
        set((st) => ({
          unseenOnBoard: st.unseenOnBoard + 1,
          freshCards: [...st.freshCards, nodeIdOf('evidence', ev.id)],
          bubble: { spot, text: ev.fact, at: Date.now() },
        }));
        const left = cluesLeft(def, location, new Set(get().session!.found));
        say({
          kind: 'found',
          title: `Clue found: ${ev.title}`,
          text: left ? `${left} more clue${left > 1 ? 's' : ''} hidden here.` : `That's everything in ${loc.name}.`,
          extra: newlyOpened(before),
        });
        return;
      }
      const decor = loc.decor?.find((d) => d.spot === spot);
      if (decor) set({ bubble: { spot, text: decor.text, at: Date.now() } });
    },

    tapCard(nodeId) {
      const { pending } = get();
      set((st) => ({ freshCards: st.freshCards.filter((x) => x !== nodeId) }));
      if (!pending) {
        set({ pending: nodeId });
        return;
      }
      if (pending === nodeId) {
        set({ pending: null });
        return;
      }
      set({ pending: null });
      get().link([pending, nodeId]);
    },

    clearPending() {
      set({ pending: null });
    },

    link(nodeIds) {
      const { def, session } = get();
      if (!def || !session) return false;
      const nodes = nodeIds.map((id) => session.nodes.find((n) => n.id === id)).filter((n): n is BoardNode => !!n);
      const out = evaluateLink(def, nodes.map((n) => n.data.refId), new Set(session.established));
      patch((s) => ({ stats: { ...s.stats, links: s.stats.links + 1 } }));

      if (out.kind === 'confirmed' || out.kind === 'contradiction') {
        const d = out.deduction;
        const id = nodeIdOf('deduction', d.id);
        const before = openIds();
        const cx = nodes.reduce((a, n) => a + n.position.x, 0) / nodes.length;
        const maxY = Math.max(...nodes.map((n) => n.position.y));
        patch((s) => {
          const node: BoardNode = {
            id,
            type: 'deduction',
            position: freeSpot(s.nodes, { x: cx, y: maxY + 180 }),
            data: { kind: 'deduction', refId: d.id },
          };
          const derived: BoardEdge[] = nodes.map((n) => ({
            id: `derived:${n.id}->${id}:${out.rule.id}`,
            source: n.id,
            target: id,
            type: 'link',
            data: { status: 'derived' },
          }));
          return {
            established: [...s.established, d.id],
            firedRules: [...s.firedRules, out.rule.id],
            nodes: [...s.nodes, node],
            edges: [...s.edges, ...derived],
          };
        });
        const kind: FeedbackKind = d.tier === 'master' ? 'master' : out.kind;
        const label = d.tier === 'master' ? 'Big discovery!' : out.kind === 'contradiction' ? 'Lie caught!' : 'Match!';
        say({ kind, title: `${label} ${d.title}`, text: out.rule.feedback, extra: newlyOpened(before) });
        set({ glow: [], freshDeduction: d.id });
        return true;
      }
      if (out.kind === 'known') {
        say({ kind: 'known', title: 'You already know this', text: out.deduction.title }, false);
        return false;
      }
      set({ shake: { ids: nodes.map((n) => n.id), at: Date.now() } });
      const text = 'text' in out ? out.text : '';
      if (out.kind === 'partial') say({ kind: 'partial', title: 'Close!', text });
      else {
        say({ kind: 'unsupported', title: 'No match', text }, false);
        patch((s) => ({ stats: { ...s.stats, misses: s.stats.misses + 1 } }));
      }
      return false;
    },

    askHint() {
      const { def, session } = get();
      if (!def || !session) return;
      const lead = nextLead(def, inHand(def, session), new Set(session.established));
      if (lead) {
        if (session.hintsUsed >= def.hints) {
          say({ kind: 'hint', title: 'No hints left', text: 'You can do it! Look for two clues with the same highlighted word.' }, false);
          return;
        }
        patch((s) => ({ hintsUsed: s.hintsUsed + 1 }));
        set({
          view: 'board',
          unseenOnBoard: 0,
          pending: null,
          glow: lead.inputs.map((r) => nodeIdOf(isDeduction(def, r) ? 'deduction' : 'evidence', r)),
        });
        say({ kind: 'hint', title: 'Hint', text: 'The glowing cards belong together. Tap one, then the other.' });
        return;
      }
      // Nothing to connect yet: point to a place that still hides a clue (free).
      const found = new Set(session.found);
      const place = openLocations(def, inHand(def, session)).find((l) => cluesLeft(def, l.id, found) > 0);
      if (place) say({ kind: 'hint', title: 'Keep searching', text: `There is still a clue hidden in ${place.name}.` }, false);
      else say({ kind: 'hint', title: 'You have what you need', text: 'Press "Solve the case" and answer the questions.' }, false);
    },

    openReading(refId) {
      set({ reading: refId });
      const s = get().session;
      if (refId && s && !s.read.includes(refId)) patch((x) => ({ read: [...x.read, refId] }));
    },

    onNodesChange(changes) {
      for (const c of changes.getByType('remove')) changes.remove(c);
      patch((s) => ({ nodes: changes.applyTo(s.nodes) }));
    },

    onEdgesChange(changes) {
      for (const c of changes.getByType('remove')) changes.remove(c);
      patch((s) => ({ edges: changes.applyTo(s.edges) }));
    },

    setAnswer(questionId, answer) {
      patch((s) => ({ answers: { ...s.answers, [questionId]: answer } }));
    },

    submit() {
      const { def, session } = get();
      if (!def || !session) return null;
      const report = gradeResolution(def, session.answers, new Set(session.established), session.hintsUsed);
      patch((s) => ({ report, stats: { ...s.stats, closedAt: Date.now() } }));
      return report;
    },

    reopen() {
      patch((s) => ({ report: null, stats: { ...s.stats, closedAt: null } }));
    },
  };
});

export function markRevealsSeen(keys: string[]) {
  const { session } = useGame.getState();
  if (!session) return;
  const add = keys.filter((k) => !session.revealedSeen.includes(k));
  if (!add.length) return;
  const next = { ...session, revealedSeen: [...session.revealedSeen, ...add] };
  useGame.setState({ session: next });
  saveSession(next);
}
