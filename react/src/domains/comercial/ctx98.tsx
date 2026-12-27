
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { dynStyles } from '../../lib/dom';
import { UiIcon } from '../sistema/ui-icons';

export interface Ctx98Item {
  key: string;
  label: string;
  
  icon?: string;
  
  hint?: string;
  danger?: boolean;
  disabled?: boolean;
  
  sep?: boolean;
  onPick: () => void;
}

export interface Ctx98State {
  x: number;
  y: number;
  items: Ctx98Item[];
}

export function ctx98Point(e: React.MouseEvent | React.KeyboardEvent): { x: number; y: number } {
  const ke = e as unknown as { clientX?: number; clientY?: number };
  let x = Math.round(ke.clientX || 0);
  let y = Math.round(ke.clientY || 0);
  if (!x && !y) {
    try {
      const r = (e.currentTarget as Element | null)?.getBoundingClientRect?.();
      if (r) {
        x = Math.round(r.left + r.width / 2);
        y = Math.round(r.bottom + 4);
      }
    } catch {
      /* sin rect: posición por defecto */
    }
  }
  return { x, y };
}

export function Ctx98Menu({ st, onClose }: { st: Ctx98State; onClose: () => void }): React.JSX.Element {
  const ref = useRef<HTMLDivElement | null>(null);
  const [p, setP] = useState({ x: st.x, y: st.y });

  
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) dynStyles(el);
  }, [p.x, p.y]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let { x, y } = st;
    const r = el.getBoundingClientRect();
    if (x + r.width > window.innerWidth - 8) x = Math.max(8, window.innerWidth - r.width - 8);
    if (y + r.height > window.innerHeight - 8) y = Math.max(8, window.innerHeight - r.height - 8);
    setP({ x: Math.round(x), y: Math.round(y) });
    try {
      el.focus();
    } catch {
      /* */
    }
    
  }, [st]);

  useEffect(() => {
    const onDown = (ev: PointerEvent): void => {
      const el = ref.current;
      if (el && ev.target instanceof Node && !el.contains(ev.target)) onClose();
    };
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        onClose();
      }
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [onClose]);

  const nav = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    const el = ref.current;
    if (!el || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    const items = Array.from(el.querySelectorAll<HTMLButtonElement>('.ctx98__item:not(:disabled)'));
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === 'ArrowDown' ? items[(i + 1) % items.length] : items[(i - 1 + items.length) % items.length];
    try {
      to.focus();
    } catch {
      /* sin foco: noop */
    }
  };

  return (
    <div
      ref={ref}
      className="ctx98"
      role="menu"
      aria-label="Menú de acciones"
      tabIndex={-1}
      data-dyn={'--ctxx:' + p.x + 'px;--ctxy:' + p.y + 'px'}
      onKeyDown={nav}
    >
      {st.items.map((it) => (
        <div key={it.key}>
          {it.sep ? <div className="ctx98__sep" role="separator" /> : null}
          <button
            type="button"
            className={'ctx98__item' + (it.danger ? ' ctx98__item--danger' : '')}
            role="menuitem"
            disabled={it.disabled}
            onClick={() => {
              onClose();
              it.onPick();
            }}
          >
            {it.icon ? <span className="ctx98__ico" aria-hidden="true"><UiIcon name={it.icon} size={12} /></span> : null}
            <span className="ctx98__lbl">{it.label}</span>
            {it.hint ? <span className="ctx98__hint">{it.hint}</span> : null}
          </button>
        </div>
      ))}
    </div>
  );
}
