import type { SceneKind } from './types';

/**
 * Clickable spots each scene template draws. Case data hides clues in these spots.
 * Kept in the engine (no React) so the validator and the future generator can use it.
 * The interview scene also accepts every person id of the case as a spot.
 */
export const SCENE_SPOTS: Record<SceneKind, string[]> = {
  office: ['safe', 'binder', 'cabinet', 'clock', 'computer'],
  lot: ['camera', 'dumpster', 'door'],
  interview: ['folder'],
  bar: ['counter', 'jukebox', 'board'],
  toll: ['screen', 'booth'],
  desk: ['drawer', 'photo', 'mug'],
};
