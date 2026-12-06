// Core data model. CASE DEFINITION (shared, read-only) is kept strictly apart
// from PLAYER SESSION state (see store/). Nothing in here depends on React.

export type EvidenceKind = 'document' | 'statement' | 'photo' | 'record' | 'object' | 'report';

export interface Evidence {
  id: string;
  title: string;
  kind: EvidenceKind;
  /** One line shown on the board card. */
  summary: string;
  /** Full text shown in the inspector. */
  body: string;
  /** Where/how it was obtained, e.g. "Police report, Tue 07:40". */
  source?: string;
  /** Available from the start, or only after a deduction unlocks it. */
  initiallyAvailable: boolean;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  description: string;
}

export type DeductionTier = 'deduction' | 'contradiction' | 'master';

export interface DeductionDef {
  id: string;
  tier: DeductionTier;
  title: string;
  text: string;
}

/**
 * A rule says: linking exactly these inputs establishes `produces`.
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
  /** Evidence ids made available when this rule first fires. */
  unlocks?: string[];
}

/** An explicit "you are on to something" pair that is not a rule by itself. */
export interface Hint {
  inputs: string[];
  text: string;
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  prompt: string;
  /** single: pick one option; multi: pick every option that applies. */
  kind: 'single' | 'multi';
  options: QuestionOption[];
}

export interface Answer {
  questionId: string;
  correct: string[];
  /** The player's attached proof must fully contain at least one of these sets. */
  proofs: string[][];
  /** Relative importance in the final score. */
  weight: number;
  /** Question that decides whether the case is solved at all (e.g. the culprit). */
  critical?: boolean;
}

/** PRIVATE CASE TRUTH: never shown to the player before resolution. */
export interface CaseTruth {
  deductions: DeductionDef[];
  rules: Rule[];
  hints: Hint[];
  answers: Answer[];
  /** Full account of what really happened, revealed after resolution. */
  solution: string;
}

export interface CaseDefinition {
  id: string;
  version: number;
  title: string;
  category: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  /** Short line for case selection. */
  tagline: string;
  /** Opening dossier text (Background). */
  briefing: string;
  /**
   * The redacted reconstruction of events ("the file"). Hidden spans are
   * written as {{deductionId|text}} and stay blacked out until the player
   * establishes that deduction. Revealing it all = understanding the case.
   */
  findings: string;
  people: Person[];
  evidence: Evidence[];
  questions: Question[];
  truth: CaseTruth;
}

export type LinkOutcome =
  | { kind: 'confirmed' | 'contradiction'; rule: Rule; deduction: DeductionDef }
  | { kind: 'known'; deduction: DeductionDef }
  | { kind: 'partial'; text: string }
  | { kind: 'unsupported'; text: string }
  | { kind: 'invalid'; text: string };
