import { del, get, set } from 'idb-keyval';
import type { Session } from './session';

const key = (caseId: string) => `open-verdict:session:${caseId}`;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export async function loadSession(caseId: string): Promise<Session | null> {
  try {
    const s = (await get(key(caseId))) as Session | undefined;
    return s && s.schema === 1 ? s : null;
  } catch {
    return null;
  }
}

/** Debounced autosave. Strips transient UI flags before writing. */
export function saveSession(s: Session): void {
  clearTimeout(timers.get(s.caseId));
  timers.set(
    s.caseId,
    setTimeout(() => {
      const clean: Session = {
        ...s,
        nodes: s.nodes.map(({ selected: _s, dragging: _d, measured: _m, ...n }) => {
          void _s;
          void _d;
          void _m;
          return { ...n, data: { ...n.data, fresh: false } };
        }),
      };
      set(key(s.caseId), clean).catch((e) => console.error('[open-verdict] save failed', e));
    }, 400),
  );
}

export async function clearSession(caseId: string): Promise<void> {
  await del(key(caseId));
}
