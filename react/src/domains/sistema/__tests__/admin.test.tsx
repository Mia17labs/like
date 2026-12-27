// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ApiAccessBox, ApiCard, ApiKeysBox, ToggleGroups, CatalogGroups, AuditLog, BackendBadge, AuditRow } from '../admin';

const card = { id: 'openai', label: 'OpenAI', ph: 'sk-...', val: 'K', shown: 'sk…K', on: true };

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

function unmount(el: HTMLDivElement, root: ReturnType<typeof createRoot>): void {
act(() => { root.unmount(); });
el.remove();
}

describe('api card 1:1', () => {
it('inner exacto (gate/onBox/panel)', () => {
    const { el, root } = mount(<ApiCard scope="global" p={card} />);
    const badge = el.querySelector('.key-status.ok');
expect(badge?.textContent).toBe('Conectada');
expect(el.querySelector('#admKey-global-openai')).not.toBeNull();

expect(el.querySelector('[data-args=\'["global","openai"]\']')).not.toBeNull();
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Activado')).toBe(true);
expect(el.querySelector('[data-arg="openai"]')).not.toBeNull();
unmount(el, root);
  });
it('ids hostiles escapados (C13)', () => {
    const evil = { ...card, id: 'a"b', label: 'L' };
    const { el, root } = mount(<ApiCard scope='g"x' p={evil} />);

    const withId = Array.from(el.querySelectorAll('[id]')).filter((n) =>
      (n.getAttribute('id') || '').includes('a"b'));
expect(withId.length).toBeGreaterThan(0);

expect(el.querySelectorAll('#a').length).toBe(0);
    const scoped = Array.from(el.querySelectorAll('[id]')).filter((n) =>
      (n.getAttribute('id') || '').includes('g"x'));
expect(scoped.length).toBeGreaterThan(0);
unmount(el, root);
  });
it('sin clave + toggleOnly', () => {
    const { el, root } = mount(<ApiCard scope="user" p={{ ...card, val: '', shown: '', on: false, toggleOnly: true }} />);
    const badge = el.querySelector('.key-status.no');
expect(badge?.textContent).toBe('Sin clave');
expect(el.textContent).toContain('aquí solo habilitación para equipo');
    const btns = Array.from(el.querySelectorAll('button'));
expect(btns.some((b) => b.textContent === 'Desactivado')).toBe(true);
unmount(el, root);
  });
it('grupos', () => {
    const { el, root } = mount(<ApiKeysBox scope="global" groups={[{ head: 'Motores IA', cards: [card] }]} />);
expect(el.querySelector('.adm-group-head')?.textContent).toBe('Motores IA');
expect(el.querySelector('.adm-grid-keys')).not.toBeNull();
unmount(el, root);
  });
});

describe('api card', () => {
it('gates con handlers (sin data-act; data-args intactos)', () => {
    const { el, root } = mount(<ApiCard scope="global" p={card} open={true} />);
    for (const a of ['admOpenGate', 'admCloseGate', 'admSaveKey', 'admDisconnectKey', 'adminToggleApiEnabled']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
    const panel = el.querySelector('#admPanel-global-openai');
expect(panel).not.toBeNull();
expect(el.querySelector('[data-args=\'["global","openai"]\']')).not.toBeNull();
unmount(el, root);
  });
});

describe('toggles/catalog 1:1', () => {
it('features', () => {
    const { el, root } = mount(
      <ToggleGroups groups={[{ head: 'G', items: [{ key: 'radar', label: 'Radar', on: true, act: 'toggleFeatureFromEl' }] }]} />,
    );
expect(el.querySelector('.adm-toggle.on')).not.toBeNull();
expect((el.querySelector('input') as HTMLInputElement | null)?.checked).toBe(true);
expect(el.querySelector('[data-arg="radar"]')).not.toBeNull();
unmount(el, root);
  });
it('catalog', () => {
    const { el, root } = mount(
      <CatalogGroups groups={[{ head: 'Web', count: 1, items: [{ id: 'web-es', name: 'W', price: '690 €', on: false }] }]} />,
    );
    const head = el.querySelector('.mod-head');
expect(head?.querySelector('b')?.textContent).toBe('Web');
expect(head?.textContent).toContain('0 de 1 activos');
expect(el.querySelector('.mod-price')?.textContent).toBe('690 €');
const sw = el.querySelector('[data-arg="web-es"]') as HTMLInputElement | null;
expect(sw?.getAttribute('data-change-act')).toBe('toggleCatalogServiceFromEl');
expect(sw?.checked).toBe(false);
unmount(el, root);
  });
});

describe('audit/badge 1:1', () => {
it('rows + selects', () => {
    const { el, root } = mount(
      <AuditLog a={{ users: ['ana'], filterUser: 'ana', filterCat: '', shown: 1, total: 2, rows: [{ ts: 0, cat: 'app', by: 'ana', msg: 'M' }] }} />,
    );
expect((el.querySelector('select') as HTMLSelectElement | null)?.value).toBe('ana');
expect(el.textContent).toContain('1 / 2 eventos');
unmount(el, root);
    const r = mount(<AuditRow e={{ ts: 0, by: 'x', msg: 'm' }} />);
expect(r.el.querySelector('b')?.textContent).toBe('x');
expect((r.el.textContent || '').endsWith('· m')).toBe(true);
unmount(r.el, r.root);
  });
it('badge', () => {
    const on = mount(<BackendBadge ready={true} />);
expect(on.el.querySelector('.key-status.ok')?.textContent).toBe('Backend conectado');
unmount(on.el, on.root);
    const off = mount(<BackendBadge ready={false} />);
expect(off.el.textContent).toBe('');
unmount(off.el, off.root);
  });
});

describe('AdminView · buzón', () => {
it('buzón con handlers (sin data-act)', async () => {
    const { AdminView } = await import('../adminview');
    const { __resetAdminForTests } = await import('../../../store/slices/admin');
    const { __resetUsersForTests } = await import('../../../store/slices/users');
    const { __resetAuthForTests, setAuthSlice } = await import('../../../store/slices/auth');
    const { __resetBugReportsForTests } = await import('../../../store/slices/bugReports');
    const { __resetAiKeysForTests } = await import('../../../store/slices/aiKeys');
    const { __resetConnForTests } = await import('../../../store/slices/conn');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetAdminForTests({} as unknown as Parameters<typeof __resetAdminForTests>[0]);
__resetUsersForTests([{ id: 'a1', name: 'Admin', role: 'admin', active: true }] as unknown as Parameters<typeof __resetUsersForTests>[0]);
__resetAuthForTests({ userId: 'a1' } as unknown as Parameters<typeof __resetAuthForTests>[0]);
setAuthSlice({ userId: 'a1' } as unknown as Parameters<typeof setAuthSlice>[0]);
__resetBugReportsForTests([]);
__resetAiKeysForTests({} as unknown as Parameters<typeof __resetAiKeysForTests>[0]);
__resetConnForTests({} as unknown as Parameters<typeof __resetConnForTests>[0]);
__resetViewForTests('admin');
    const { el, root } = mount(<AdminView />);
    for (const a of ['exportBugReports', 'clearBugReports', 'exportAdminConfig']) {
expect(el.querySelectorAll('[data-act="' + a + '"]').length).toBe(0);
    }
expect(el.querySelector('[data-act="saveAdminKeys"]')).not.toBeNull();
expect(el.textContent).toContain('Buzón vacío');
unmount(el, root);
  });
});

describe('ApiAccessBox', () => {
it('pinta 5 roles + botón de excepciones', () => {
    const { el, root } = mount(<ApiAccessBox apiId="openai" />);
    const checks = el.querySelectorAll('.adm-access-check input[type="checkbox"]');
expect(checks.length).toBe(5);
expect(el.textContent).toContain('Excepciones por usuario');
unmount(el, root);
  });
});

describe('ApiCard Recordar', () => {
afterEach(() => { vi.unstubAllEnvs(); });
  it('en modo servidor muestra Recordar solo para no-Vault', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    const g = mount(<ApiCard scope="global" p={{ ...card, id: 'places', label: 'Places' }} />);
expect(g.el.querySelector('.api-panel-actions .save-keys input[type="checkbox"]')).not.toBeNull();
unmount(g.el, g.root);
    const s = mount(<ApiCard scope="global" p={{ ...card, id: 'openrouter', label: 'OR' }} />);
expect(s.el.querySelector('.api-panel-actions .save-keys')).toBeNull();
unmount(s.el, s.root);
  });
  it('en modo servidor cada tarjeta global trae botón Servidor', () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'k');
    const g = mount(<ApiCard scope="global" p={{ ...card, id: 'places', label: 'Places' }} />);
    const btns = Array.from(g.el.querySelectorAll('.api-panel-actions button')).map((b) => b.textContent);
expect(btns).toContain('Servidor');
expect(btns).not.toContain('Quitar equipo');
unmount(g.el, g.root);
    const u = mount(<ApiCard scope="user" p={{ ...card, id: 'places', label: 'Places' }} />);
expect(Array.from(u.el.querySelectorAll('.api-panel-actions button')).map((b) => b.textContent)).not.toContain('Servidor');
unmount(u.el, u.root);
  });
});
