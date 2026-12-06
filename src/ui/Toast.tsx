import { useEffect, useState } from 'react';
import { useGame, type FeedbackKind } from '../store/session';
import { Icon } from './Icon';

const ICON: Record<FeedbackKind, Parameters<typeof Icon>[0]['name']> = {
  found: 'search',
  confirmed: 'clue',
  contradiction: 'lie',
  master: 'star',
  partial: 'bulb',
  unsupported: 'board',
  known: 'check',
  info: 'lock',
  hint: 'bulb',
};

export function Toast() {
  const f = useGame((s) => s.feedback);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!f) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), f.extra ? 6500 : 4500);
    return () => clearTimeout(t);
  }, [f]);
  if (!f) return null;
  return (
    <div key={f.id} className={`toast toast-${f.kind}${visible ? ' is-visible' : ''}`} role="status" >
      <span className="toast-icon">
        <Icon name={ICON[f.kind]} size={24} />
      </span>
      <div>
        <div className="toast-title">{f.title}</div>
        <div className="toast-text">{f.text}</div>
        {f.extra && <div className="toast-extra">{f.extra}</div>}
      </div>
    </div>
  );
}
