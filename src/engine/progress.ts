import type { CaseDefinition, Location } from './types';

/** A location is open once every id it requires is found or established. */
export function isLocationOpen(loc: Location, known: ReadonlySet<string>): boolean {
  return loc.requires.every((id) => known.has(id));
}

export function openLocations(def: CaseDefinition, known: ReadonlySet<string>): Location[] {
  return def.locations.filter((l) => isLocationOpen(l, known));
}

/** Evidence the player can still find in open places. */
export function cluesLeft(def: CaseDefinition, locationId: string, found: ReadonlySet<string>): number {
  return def.evidence.filter((e) => e.foundAt?.location === locationId && !found.has(e.id)).length;
}

export type GoalState = 'open' | 'ready';

/**
 * For each question: 'ready' once the player holds at least one complete proof set.
 * Tells the player what they are working toward without giving the answer away.
 */
export function goalStates(def: CaseDefinition, inHand: ReadonlySet<string>): Record<string, GoalState> {
  const out: Record<string, GoalState> = {};
  for (const a of def.truth.answers) {
    out[a.questionId] = a.proofs.some((set) => set.every((id) => inHand.has(id))) ? 'ready' : 'open';
  }
  return out;
}
