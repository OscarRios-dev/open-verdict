export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'redacted'; key: string; text: string; revealed: boolean };

const MARK = /\{\{([^|}]+)\|([^}]+)\}\}/g;

/** Split "{{key|text}}" markers into plain and redacted segments. */
export function parseRedacted(src: string, revealed: ReadonlySet<string>): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of src.matchAll(MARK)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'text', text: src.slice(last, at) });
    out.push({ kind: 'redacted', key: m[1], text: m[2], revealed: revealed.has(m[1]) });
    last = at + m[0].length;
  }
  if (last < src.length) out.push({ kind: 'text', text: src.slice(last) });
  return out;
}

/** Keys referenced by redaction markers in a text. */
export function redactionKeys(src: string): string[] {
  return [...src.matchAll(MARK)].map((m) => m[1]);
}
