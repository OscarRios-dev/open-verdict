// Core data model. CASE DEFINITION (shared, read-only) is kept strictly apart
// from PLAYER SESSION state (see store/). Nothing in here depends on React.
//
// Text conventions:
//   **word**          highlighted key fact (shown in colour on cards and documents)
//   {{key|text}}      redacted span in the story, lifted when deduction `key` is established

export type IconName =
  | 'report'
  | 'safe'
  | 'binder'
  | 'car'
  | 'camera'
  | 'speech'
  | 'letter'
  | 'receipt'
  | 'toll'
  | 'clue'
  | 'lie'
  | 'star';

export interface Evidence {
  id: string;
  title: string;
  icon: IconName;
  /** One short line shown on the card. Use **word** for the key fact. */
  fact: string;
  /** Full document text, shown when the player reads the card. */
  body: string;
  /** Where it is found. Omit for evidence handed over at the start (startsOnBoard). */
  foundAt?: { location: string; spot: string };
  startsOnBoard?: boolean;
}

export interface Look {
  skin: string;
  hair: string;
  hairStyle: 'short' | 'long' | 'bun' | 'curly' | 'bald';
  shirt: string;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  look: Look;
}

export type SceneKind = 'office' | 'lot' | 'interview' | 'bar' | 'toll' | 'desk';

export interface Location {
  id: string;
  name: string;
  scene: SceneKind;
  /** One line shown when entering. */
  intro: string;
  /** Ids (found evidence or established deductions) needed before this place opens. */
  requires: string[];
  /** Why it is locked, in the player's words. */
  lockedHint?: string;
  /** Clickable things that are not clues: short flavour lines. Keep these few. */
  decor?: { spot: string; text: string }[];
}

export type DeductionTier = 'deduction' | 'contradiction' | 'master';

export interface DeductionDef {
  id: string;
  tier: DeductionTier;
  title: string;
  text: string;
}

/**
 * Linking exactly these inputs establishes `produces`.
 * Inputs may be evidence, people or other deductions (chains).
 * Several rules may produce the same deduction (alternative paths).
 */
export interface Rule {
  id: string;
  inputs: string[];
  produces: string;
  /** Shown when the link is confirmed. */
  feedback: string;
  /** Shown when the player links only part of the inputs. */
  partialHint?: string;
}

/** A near-miss pair: "you're close" plus a nudge. Never the answer. */
export interface Hint {
  inputs: string[];
  text: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  /** Person id to show a portrait on the option. */
  person?: string;
}

export interface Question {
  id: string;
  prompt: string;
  /** Short label for the goals list, e.g. "Who?". */
  short: string;
  kind: 'single' | 'multi';
  options: QuestionOption[];
}

export interface Answer {
  questionId: string;
  correct: string[];
  /** The player's attached proof must fully contain at least one of these sets. */
  proofs: string[][];
  weight: number;
  /** Decides whether the case is solved at all (e.g. the culprit). */
  critical?: boolean;
}

/** PRIVATE CASE TRUTH: never shown to the player before resolution. */
export interface CaseTruth {
  deductions: DeductionDef[];
  rules: Rule[];
  hints: Hint[];
  answers: Answer[];
  solution: string;
}

export interface CaseDefinition {
  id: string;
  version: number;
  title: string;
  category: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  tagline: string;
  /** 2–3 short sentences. */
  briefing: string;
  /** The redacted story. Every bar lifted is a step toward the truth. */
  findings: string;
  people: Person[];
  locations: Location[];
  evidence: Evidence[];
  questions: Question[];
  /** Free hints per case. */
  hints: number;
  truth: CaseTruth;
}

export type LinkOutcome =
  | { kind: 'confirmed' | 'contradiction'; rule: Rule; deduction: DeductionDef }
  | { kind: 'known'; deduction: DeductionDef }
  | { kind: 'partial'; text: string }
  | { kind: 'unsupported'; text: string }
  | { kind: 'invalid'; text: string };
