import { redactionKeys } from './redaction';
import type { CaseDefinition } from './types';

export interface SolveTrace {
  established: Set<string>;
  available: Set<string>;
  /** Rule ids in the order a perfect player could fire them. */
  order: string[];
}

/** Fire every rule that can fire until nothing changes: what a perfect player can reach. */
export function solve(def: CaseDefinition): SolveTrace {
  const available = new Set(def.evidence.filter((e) => e.initiallyAvailable).map((e) => e.id));
  const people = new Set(def.people.map((p) => p.id));
  const established = new Set<string>();
  const order: string[] = [];
  const known = (id: string) => available.has(id) || people.has(id) || established.has(id);

  let changed = true;
  while (changed) {
    changed = false;
    for (const r of def.truth.rules) {
      if (order.includes(r.id) || !r.inputs.every(known)) continue;
      order.push(r.id);
      established.add(r.produces);
      r.unlocks?.forEach((id) => available.add(id));
      changed = true;
    }
  }
  return { established, available, order };
}

/** Structural and logical checks. A case with any error must not be playable. */
export function validateCase(def: CaseDefinition): string[] {
  const errors: string[] = [];
  const evidence = new Set(def.evidence.map((e) => e.id));
  const people = new Set(def.people.map((p) => p.id));
  const deductions = new Set(def.truth.deductions.map((d) => d.id));
  const questions = new Map(def.questions.map((q) => [q.id, q]));

  const all = [...def.evidence.map((e) => e.id), ...def.people.map((p) => p.id), ...def.truth.deductions.map((d) => d.id)];
  const seen = new Set<string>();
  for (const id of all) {
    if (seen.has(id)) errors.push(`Duplicate id ${id}`);
    seen.add(id);
  }
  const exists = (id: string) => evidence.has(id) || people.has(id) || deductions.has(id);

  for (const r of def.truth.rules) {
    if (r.inputs.length < 2) errors.push(`Rule ${r.id} needs at least two inputs`);
    r.inputs.filter((id) => !exists(id)).forEach((id) => errors.push(`Rule ${r.id}: unknown input ${id}`));
    if (!deductions.has(r.produces)) errors.push(`Rule ${r.id}: unknown product ${r.produces}`);
    if (r.inputs.includes(r.produces)) errors.push(`Rule ${r.id} produces one of its own inputs`);
    r.unlocks?.forEach((id) => {
      if (!evidence.has(id)) errors.push(`Rule ${r.id}: unlocks unknown evidence ${id}`);
    });
  }
  for (const h of def.truth.hints) {
    h.inputs.filter((id) => !exists(id)).forEach((id) => errors.push(`Hint: unknown input ${id}`));
    if (def.truth.rules.some((r) => r.inputs.length === h.inputs.length && r.inputs.every((x) => h.inputs.includes(x))))
      errors.push(`Hint ${h.inputs.join('+')} shadows a rule`);
  }

  for (const key of redactionKeys(def.findings)) {
    if (!deductions.has(key)) errors.push(`Findings: unknown redaction key ${key}`);
  }

  for (const a of def.truth.answers) {
    const q = questions.get(a.questionId);
    if (!q) {
      errors.push(`Answer for unknown question ${a.questionId}`);
      continue;
    }
    a.correct
      .filter((c) => !q.options.some((o) => o.id === c))
      .forEach((c) => errors.push(`${q.id}: correct option ${c} is not an option`));
    if (q.kind === 'single' && a.correct.length !== 1) errors.push(`${q.id}: single question needs one answer`);
    a.proofs.flat().filter((id) => !exists(id)).forEach((id) => errors.push(`${q.id}: unknown proof ${id}`));
  }
  def.questions
    .filter((q) => !def.truth.answers.some((a) => a.questionId === q.id))
    .forEach((q) => errors.push(`Question ${q.id} has no answer`));
  if (!def.truth.answers.some((a) => a.critical)) errors.push('No critical question (the case must have a decisive answer)');

  // Solvability: a perfect player must reach every deduction and prove every answer.
  const trace = solve(def);
  deductions.forEach((id) => {
    if (!trace.established.has(id)) errors.push(`Deduction ${id} is unreachable`);
  });
  evidence.forEach((id) => {
    if (!trace.available.has(id)) errors.push(`Evidence ${id} can never be obtained`);
  });
  const reachable = (id: string) => trace.established.has(id) || trace.available.has(id) || people.has(id);
  for (const a of def.truth.answers) {
    if (!a.proofs.some((set) => set.every(reachable))) errors.push(`${a.questionId}: no proof set is reachable`);
  }
  return errors;
}
