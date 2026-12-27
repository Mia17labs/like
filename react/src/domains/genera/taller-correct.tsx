import { useEffect } from 'react';
import type { TallerCorrectMsg } from '../../store/slices/tallerUi';

export function CorrectLog({ msgs }: { msgs: TallerCorrectMsg[] }): React.JSX.Element {
useEffect(() => {
    try {
      const el = document.getElementById('tallerCorrectLog');
      if (el) el.scrollTop = el.scrollHeight;
    } catch {
      /* noop */
    }
  }, [msgs]);
  return (
    <>{msgs.map((m) => (<div key={m.id} className={'taller-correct-msg ' + m.role}>{m.text}</div>))}</>
  );
}
