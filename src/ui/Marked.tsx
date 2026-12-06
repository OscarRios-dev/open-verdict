import { parseMarked } from '../engine/redaction';

/** Text with **key facts** highlighted. */
export function Marked({ text }: { text: string }) {
  return (
    <>
      {parseMarked(text).map((m, i) =>
        m.key ? (
          <mark key={i} className="key">
            {m.text}
          </mark>
        ) : (
          <span key={i}>{m.text}</span>
        ),
      )}
    </>
  );
}
