import type { CaseDefinition, DeductionDef, LinkOutcome, Rule } from './types';

const UNSUPPORTED = "These two don't connect. Try another pair.";
const NARROW_DOWN = 'Some of these belong together, but not all. Try fewer clues.';
const GENERIC_PARTIAL = "You're close! One more clue is missing.";

const uniq = (ids: string[]) => [...new Set(ids)];

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  return b.every((x) => s.has(x));
}

function isSubset(small: string[], big: string[]): boolean {
  const s = new Set(big);
  return small.every((x) => s.has(x));
}

export function findDeduction(def: CaseDefinition, id: string): DeductionDef | undefined {
  return def.truth.deductions.find((d) => d.id === id);
}

/**
 * Deterministically evaluate a link between items on the board.
 * `established` holds the deduction ids the player has already produced.
 */
export function evaluateLink(def: CaseDefinition, inputIds: string[], established: ReadonlySet<string>): LinkOutcome {
  const ids = uniq(inputIds);
  if (ids.length < 2) return { kind: 'invalid', text: 'Pick two different clues.' };
  const { rules, hints } = def.truth;

  // 1. Exact rule match. Prefer a rule whose product is still new.
  const exact = rules.filter((r) => sameSet(r.inputs, ids));
  const fresh = exact.find((r) => !established.has(r.produces));
  if (fresh) return fire(def, fresh);
  if (exact.length > 0) return { kind: 'known', deduction: findDeduction(def, exact[0].produces)! };

  // 2. Explicit near-miss.
  const hint = hints.find((h) => sameSet(h.inputs, ids));
  if (hint) return { kind: 'partial', text: hint.text };

  // 3. Part of a larger rule.
  const parent = rules.find(
    (r) => r.inputs.length > ids.length && isSubset(ids, r.inputs) && !established.has(r.produces),
  );
  if (parent) return { kind: 'partial', text: parent.partialHint ?? GENERIC_PARTIAL };

  // 4. A rule buried in extra clues.
  const inner = rules.find(
    (r) => r.inputs.length < ids.length && isSubset(r.inputs, ids) && !established.has(r.produces),
  );
  if (inner) return { kind: 'partial', text: NARROW_DOWN };

  return { kind: 'unsupported', text: UNSUPPORTED };
}

function fire(def: CaseDefinition, rule: Rule): LinkOutcome {
  const deduction = findDeduction(def, rule.produces);
  if (!deduction) throw new Error(`Case ${def.id}: rule ${rule.id} produces unknown ${rule.produces}`);
  return { kind: deduction.tier === 'contradiction' ? 'contradiction' : 'confirmed', rule, deduction };
}

/**
 * The next pair a stuck player should look at: the first rule (in case order) whose
 * inputs are all in hand and whose conclusion is still missing. Deterministic.
 */
export function nextLead(def: CaseDefinition, inHand: ReadonlySet<string>, established: ReadonlySet<string>): Rule | null {
  return (
    def.truth.rules.find((r) => !established.has(r.produces) && r.inputs.every((id) => inHand.has(id))) ?? null
  );
}
