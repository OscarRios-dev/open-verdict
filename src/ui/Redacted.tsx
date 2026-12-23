import { useEffect, useState } from 'react';
import { parseRedacted } from '../engine/redaction';

/**
 * A blacked-out span. When `revealed` flips to true (or `animate` is set on mount),
 * the black bar slides away: the signature motion of Open Verdict.
 */
export function Redacted({ text, revealed, animate = false }: { text: string; revealed: boolean; animate?: boolean }) {
  return <RedactedSpan key={revealed ? 'revealed' : 'hidden'} text={text} revealed={revealed} animate={animate} />;
}

function RedactedSpan({ text, revealed, animate }: { text: string; revealed: boolean; animate: boolean }) {
  const [shown, setShown] = useState(revealed && !animate);
  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => setShown(true), animate ? 250 : 0);
    return () => clearTimeout(t);
  }, [revealed, animate]);
  // While hidden, the DOM holds a same-length filler, never the real words.
  const content = revealed ? text : text.replace(/\S/g, 'x');
  return (
    <span className={`redact${revealed && shown ? ' is-revealed' : ''}`} aria-label={revealed && shown ? undefined : 'Redacted'}>
      <span className="redact-text" aria-hidden={!revealed || !shown}>
        {content}
      </span>
    </span>
  );
}

/** Render a text with {{key|text}} markers. `fresh` keys animate their reveal. */
export function RedactedText({
  src,
  revealed,
  fresh = new Set<string>(),
}: {
  src: string;
  revealed: ReadonlySet<string>;
  fresh?: ReadonlySet<string>;
}) {
  return (
    <>
      {parseRedacted(src, revealed).map((s, i) =>
        s.kind === 'text' ? (
          <span key={i}>{s.text}</span>
        ) : (
          <Redacted key={i} text={s.text} revealed={s.revealed} animate={fresh.has(s.key)} />
        ),
      )}
    </>
  );
}

/** A row of bars standing in for material the player has not obtained yet. */
export function RedactedBar({ widths = [42, 28, 60] }: { widths?: number[] }) {
  return (
    <span className="redact-bar-row" aria-label="Classified">
      {widths.map((w, i) => (
        <span key={i} className="redact-bar" style={{ width: `${w}%` }} />
      ))}
    </span>
  );
}
