import type { CaseDefinition, DeductionDef, LinkOutcome, Rule } from './types';

const UNSUPPORTED =
  'Nothing in the file supports this link yet. Keep it as a personal note, or look for what ties them together.';
const NARROW_DOWN =
  'Part of this selection holds together, but not all of it. Try linking fewer pieces.';
const GENERIC_PARTIAL =
  'These are related, but something is missing to draw a conclusion.';

function uniq(ids: string[]): string[] {
  return [...new Set(ids)];
}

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
 * Deterministically evaluate a link between board items.
 * `established` holds the deduction ids the player has already produced.
 */
export function evaluateLink(
  def: CaseDefinition,
  inputIds: string[],
  established: ReadonlySet<string>,
): LinkOutcome {
  const ids = uniq(inputIds);
  if (ids.length < 2) return { kind: 'invalid', text: 'A link needs at least two items.' };

  const { rules, hints } = def.truth;

  // 1. Exact rule match. Prefer a rule whose product is still new.
  const exact = rules.filter((r) => sameSet(r.inputs, ids));
  const fresh = exact.find((r) => !established.has(r.produces));
  if (fresh) return fire(def, fresh);
  if (exact.length > 0) {
    const d = findDeduction(def, exact[0].produces)!;
    return { kind: 'known', deduction: d };
  }

  // 2. Explicit hint pair.
  const hint = hints.find((h) => sameSet(h.inputs, ids));
  if (hint) return { kind: 'partial', text: hint.text };

  // 3. Part of a larger rule.
  const parent = rules.find(
    (r) => r.inputs.length > ids.length && isSubset(ids, r.inputs) && !established.has(r.produces),
  );
  if (parent) return { kind: 'partial', text: parent.partialHint ?? GENERIC_PARTIAL };

  // 4. Contains a rule plus extra noise.
  const inner = rules.find(
    (r) => r.inputs.length < ids.length && isSubset(r.inputs, ids) && !established.has(r.produces),
  );
  if (inner) return { kind: 'partial', text: NARROW_DOWN };

  return { kind: 'unsupported', text: UNSUPPORTED };
}

function fire(def: CaseDefinition, rule: Rule): LinkOutcome {
  const deduction = findDeduction(def, rule.produces);
  if (!deduction) throw new Error(`Case ${def.id}: rule ${rule.id} produces unknown ${rule.produces}`);
  return {
    kind: deduction.tier === 'contradiction' ? 'contradiction' : 'confirmed',
    rule,
    deduction,
  };
}

/** Evidence ids available to the player given the deductions established so far. */
export function availableEvidence(def: CaseDefinition, firedRules: ReadonlySet<string>): Set<string> {
  const out = new Set(def.evidence.filter((e) => e.initiallyAvailable).map((e) => e.id));
  for (const r of def.truth.rules) {
    if (firedRules.has(r.id)) r.unlocks?.forEach((id) => out.add(id));
  }
  return out;
}
