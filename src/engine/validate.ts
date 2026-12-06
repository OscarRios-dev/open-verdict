import { isLocationOpen } from './progress';
import { redactionKeys } from './redaction';
import type { CaseDefinition, SceneKind } from './types';
import { SCENE_SPOTS } from './scenes';

export interface SolveTrace {
  /** Evidence found + deductions established by a perfect player. */
  known: Set<string>;
  established: Set<string>;
  found: Set<string>;
  openLocations: Set<string>;
  /** Rule ids in the order a perfect player could fire them. */
  order: string[];
}

/** Search every open place and fire every possible rule until nothing changes. */
export function solve(def: CaseDefinition): SolveTrace {
  const found = new Set(def.evidence.filter((e) => e.startsOnBoard).map((e) => e.id));
  const established = new Set<string>();
  const people = def.people.map((p) => p.id);
  const open = new Set<string>();
  const order: string[] = [];
  const known = () => new Set([...found, ...established, ...people]);

  let changed = true;
  while (changed) {
    changed = false;
    const k = known();
    for (const loc of def.locations) {
      if (open.has(loc.id) || !isLocationOpen(loc, k)) continue;
      open.add(loc.id);
      def.evidence.filter((e) => e.foundAt?.location === loc.id).forEach((e) => found.add(e.id));
      changed = true;
    }
    const k2 = known();
    for (const r of def.truth.rules) {
      if (order.includes(r.id) || !r.inputs.every((id) => k2.has(id))) continue;
      order.push(r.id);
      established.add(r.produces);
      changed = true;
    }
  }
  return { known: known(), established, found, openLocations: open, order };
}

/** Structural and logical checks. A case with any error must not be playable. */
export function validateCase(def: CaseDefinition): string[] {
  const errors: string[] = [];
  const evidence = new Set(def.evidence.map((e) => e.id));
  const people = new Set(def.people.map((p) => p.id));
  const deductions = new Set(def.truth.deductions.map((d) => d.id));
  const locations = new Map(def.locations.map((l) => [l.id, l]));
  const questions = new Map(def.questions.map((q) => [q.id, q]));

  const seen = new Set<string>();
  for (const id of [...evidence, ...people, ...deductions, ...locations.keys()]) {
    if (seen.has(id)) errors.push(`Duplicate id ${id}`);
    seen.add(id);
  }
  const exists = (id: string) => evidence.has(id) || people.has(id) || deductions.has(id);

  // Places and where clues hide.
  const spotsUsed = new Set<string>();
  const spotsOf = (scene: SceneKind) =>
    scene === 'interview' ? new Set([...people, ...SCENE_SPOTS.interview]) : new Set(SCENE_SPOTS[scene]);
  for (const e of def.evidence) {
    if (!e.foundAt && !e.startsOnBoard) errors.push(`Evidence ${e.id} is never found`);
    if (!e.foundAt) continue;
    const loc = locations.get(e.foundAt.location);
    if (!loc) {
      errors.push(`Evidence ${e.id}: unknown location ${e.foundAt.location}`);
      continue;
    }
    if (!spotsOf(loc.scene).has(e.foundAt.spot)) errors.push(`Evidence ${e.id}: scene ${loc.scene} has no spot ${e.foundAt.spot}`);
    const key = `${loc.id}/${e.foundAt.spot}`;
    if (spotsUsed.has(key)) errors.push(`Two clues share ${key}`);
    spotsUsed.add(key);
  }
  for (const loc of def.locations) {
    loc.requires.filter((id) => !exists(id)).forEach((id) => errors.push(`Location ${loc.id}: unknown requirement ${id}`));
    for (const d of loc.decor ?? []) {
      if (!spotsOf(loc.scene).has(d.spot)) errors.push(`Location ${loc.id}: decor on unknown spot ${d.spot}`);
      if (spotsUsed.has(`${loc.id}/${d.spot}`)) errors.push(`Location ${loc.id}: decor and clue share ${d.spot}`);
    }
  }

  for (const r of def.truth.rules) {
    if (r.inputs.length < 2) errors.push(`Rule ${r.id} needs at least two inputs`);
    r.inputs.filter((id) => !exists(id)).forEach((id) => errors.push(`Rule ${r.id}: unknown input ${id}`));
    if (!deductions.has(r.produces)) errors.push(`Rule ${r.id}: unknown product ${r.produces}`);
    if (r.inputs.includes(r.produces)) errors.push(`Rule ${r.id} produces one of its own inputs`);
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
  if (!def.truth.answers.some((a) => a.critical)) errors.push('No critical question (the case needs a decisive answer)');

  // Solvability: a perfect player opens every place, finds every clue, reaches every deduction.
  const trace = solve(def);
  locations.forEach((_, id) => {
    if (!trace.openLocations.has(id)) errors.push(`Location ${id} never opens`);
  });
  deductions.forEach((id) => {
    if (!trace.established.has(id)) errors.push(`Deduction ${id} is unreachable`);
  });
  evidence.forEach((id) => {
    if (!trace.found.has(id)) errors.push(`Evidence ${id} can never be found`);
  });
  for (const a of def.truth.answers) {
    if (!a.proofs.some((set) => set.every((id) => trace.known.has(id)))) errors.push(`${a.questionId}: no proof set is reachable`);
  }
  return errors;
}
