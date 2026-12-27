// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';

function Counter(): React.JSX.Element {
  const [n, setN] = useState(0);
  return <button type="button" onClick={() => setN((v) => v + 1)}>n={n}</button>;
}

describe('happy-dom smoke (T5a)', () => {
it('render + click actualizan el DOM', () => {
    const el = document.createElement('div');
document.body.appendChild(el);
    const root = createRoot(el);
act(() => { root.render(<Counter />); });
    const btn = el.querySelector('button') as HTMLButtonElement | null;
expect(btn && btn.textContent).toBe('n=0');
act(() => { (btn as HTMLButtonElement).click(); });
expect((btn as HTMLButtonElement).textContent).toBe('n=1');
act(() => { root.unmount(); });
el.remove();
  });
});
