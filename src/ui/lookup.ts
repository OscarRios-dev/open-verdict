import type { CaseDefinition, DeductionDef, Evidence, Person } from '../engine/types';

export type Item =
  | { type: 'evidence'; item: Evidence }
  | { type: 'person'; item: Person }
  | { type: 'deduction'; item: DeductionDef };

export function lookup(def: CaseDefinition, refId: string): Item | null {
  const e = def.evidence.find((x) => x.id === refId);
  if (e) return { type: 'evidence', item: e };
  const p = def.people.find((x) => x.id === refId);
  if (p) return { type: 'person', item: p };
  const d = def.truth.deductions.find((x) => x.id === refId);
  if (d) return { type: 'deduction', item: d };
  return null;
}

export function itemTitle(def: CaseDefinition, refId: string): string {
  const it = lookup(def, refId);
  if (!it) return refId;
  return it.type === 'person' ? it.item.name : it.item.title;
}

export const KIND_LABEL: Record<string, string> = {
  document: 'Document',
  statement: 'Statement',
  photo: 'Photograph',
  record: 'Record',
  object: 'Object',
  report: 'Report',
};
