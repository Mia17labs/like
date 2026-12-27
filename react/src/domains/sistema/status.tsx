import type React from 'react';

export function StatusSpan({ cls, text }: { cls: string; text: string }): React.JSX.Element {
  return <span className={cls}>{text}</span>;
}

export function StatusPair(): React.JSX.Element {
  return (
    <>
<span className="key-status ok">Places listo</span> <span className="dim small">≠ Gemini</span>
</>
  );
}

export interface StatusBit {
cls: string;
text: string;
}

export function StatusDuo({ a, b }: { a: StatusBit; b: StatusBit | null }): React.JSX.Element {
  if (!b) {
    return <StatusSpan cls={a.cls} text={a.text} />;
  }
  return (
    <>
<span className={a.cls}>{a.text}</span> <span className={b.cls}>{b.text}</span>
</>
  );
}
