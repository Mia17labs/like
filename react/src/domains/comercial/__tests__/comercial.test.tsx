// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { normHtml } from '../../../test-utils';
import { CrmDetail, Followup, SvcChips, WebCard, PropEmpty, aiBodyHtml, PipeFilt, PipeSide, Kanban } from '../comercial';
import { decodeHtmlEntities } from '../../../lib/sanitize';
import { PropuestasView } from '../propuestasview';
import { __resetVariantForTests, setVariantSlice } from '../../../store/slices/variant';
import { __resetPropBizForTests } from '../../../store/slices/propBiz';
import { __resetPackForTests } from '../../../store/slices/pack';
import { __resetOutboxForTests } from '../../../store/slices/outbox';
import { __resetInboxForTests } from '../../../store/slices/inbox';
import { __resetBizForTests } from '../../../store/slices/biz';
import { __resetViewForTests } from '../../../store/slices/view';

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

describe('crm/proposals 1:1', () => {
it('crm detail (inputs no controlados)', () => {
    const { el, root } = mount(<CrmDetail b={{ id: 'a&b', name: 'N', phone: '1' }} />);
expect(el.querySelector('#crmEdPhone')).not.toBeNull();
expect(el.querySelector('[data-arg]')?.getAttribute('data-arg')).toBe('a&b');
expect(el.textContent).toContain('Enriquecer con Google');

expect(el.querySelectorAll('[data-act="crmSaveDetail"]').length).toBe(0);
unmount(el, root);
  });
it('followup', () => {
    const { el, root } = mount(<Followup d={{ st: 'x', days: 3, tip: 'T' }} />);
expect(el.textContent).toContain('hace 3d');
expect(el.textContent).toContain('Marcar enviado');
unmount(el, root);
  });
it('svc chips', () => {
    const { el, root } = mount(<SvcChips chips={[{ id: 's', label: 'L' }]} />);
expect(el.querySelector('[data-arg="s"]')).not.toBeNull();
unmount(el, root);
  });
it('web cards', () => {
    const { el, root } = mount(<WebCard d={{ mode: 'ready', company: 'C', tagline: 'T', checked: true, bizId: 'b' }} />);
expect((el.querySelector('input') as HTMLInputElement | null)?.checked).toBe(true);
expect(el.textContent).toContain('Previsualizar');
unmount(el, root);
    const v = mount(<WebCard d={{ mode: 'empty', bizId: 'b' }} />);
expect(v.el.textContent).toContain('Generar ahora');
unmount(v.el, v.root);
  });
it('ai body (IA escapada, nunca cruda)', () => {
expect(aiBodyHtml('a\n\nb')).toBe('<p>a</p><p>b</p>');
expect(aiBodyHtml('<script>x</script>')).toContain('&lt;script&gt;');
    const { el, root } = mount(<PropEmpty />);
expect(el.textContent).toContain('Elige un negocio.');
unmount(el, root);
  });
it('propDecode (entidades del pintor sin parse)', () => {
expect(decodeHtmlEntities('a &lt;b&gt; &amp; &quot;q&quot; &#39;')).toBe('a <b> & "q" \'');
expect(decodeHtmlEntities('a&#65;b')).toBe('aAb');
expect(decodeHtmlEntities('&unknown;')).toBe('&unknown;');
expect(decodeHtmlEntities('limpio')).toBe('limpio');
  });
it('pipe filt', () => {
    const { el, root } = mount(<PipeFilt filter="mine" myTasks={2} />);
expect(el.textContent).toContain('Mis leads');
expect(el.textContent).toContain('2 tareas');
unmount(el, root);
  });
it('pipe side', () => {
    const { el, root } = mount(
      <PipeSide
d={{
apprMode: 'mgr',
approvals: [{ id: 'r', biz: 'B', by: 'A', from: 'X', to: 'Y' }],
approvalsEmpty: 'E',
canForm: true,
assignees: [{ id: 'a', label: 'L' }],
bizOpts: [],
tasks: [{ id: 't', title: 'T', who: 'W', due: '', fromName: '', notes: '', canDelete: true }],
        }}
      />,
    );
expect(el.textContent).toContain('Aprobaciones pipeline');
expect(el.textContent).toContain('Aprobar');
expect(el.textContent).toContain('Asignar tarea');
expect(el.textContent).toContain('Eliminar');
unmount(el, root);
  });
it('kanban', () => {
    const { el, root } = mount(
      <Kanban
cols={[{ stage: 'nuevo', label: 'Nuevo', total: 1, items: [{ id: 'b', name: 'N', sector: '', city: '', country: '', meta: '', pend: false, pendStage: '', ownerName: null, ownerCtl: null }], hasMore: true, moreN: 5 }]}
      />,
    );
expect(el.querySelector('[data-stage="nuevo"]')).not.toBeNull();
expect(el.querySelector('[draggable="true"]')).not.toBeNull();
expect(el.textContent).toContain('Mostrar 5 más');
unmount(el, root);
    const v = mount(<Kanban cols={[{ stage: 'x', label: 'X', total: 0, items: [], hasMore: false, moreN: 0 }]} />);
expect(v.el.textContent).toContain('Vacío');
unmount(v.el, v.root);
  });
});

describe('FlagCc', () => {
it('genérico idéntico (GEO sin ramas por país)', async () => {
    const { FlagCc } = await import('../comercial');
    const { flag } = await import('../../sistema/empty');
    for (const cc of ['ES', 'IT', 'PT', 'US', 'XX', null, undefined]) {
      const m = mount(<FlagCc cc={cc} />);

expect(normHtml(m.el.innerHTML)).toBe(normHtml(flag(cc)));
unmount(m.el, m.root);
    }
  });
});

describe('PropuestasView · estilo de mensaje', () => {
it('msgstyle sin on inicial y con fallback delegado', () => {
__resetVariantForTests('A');
__resetPropBizForTests(null);
__resetPackForTests([]);
__resetOutboxForTests([]);
__resetInboxForTests([]);
__resetBizForTests([]);
__resetViewForTests('propuestas');
    const { el, root } = mount(<PropuestasView />);
expect(el.querySelector('[data-act="propMsgStyle"]')).not.toBeNull();
expect(el.querySelector('[data-arg="short"]')).not.toBeNull();

    const styled = Array.from(el.querySelectorAll('[data-act="propMsgStyle"]'));
expect(styled.some((b) => b.classList.contains('on'))).toBe(false);
unmount(el, root);
  });
it('renderProposals sin negocio no borra el texto del usuario', async () => {
__resetPropBizForTests(null);
__resetBizForTests([]);
    const ta = document.createElement('textarea');
ta.id = 'waText';
ta.value = 'L1\nL2\nL3\nL4\nL5';
document.body.appendChild(ta);
    const { renderProposals } = await import('../comercial-prop');
renderProposals();
expect(ta.value).toBe('L1\nL2\nL3\nL4\nL5');
ta.value = '';
renderProposals();
expect(ta.value).toBe('');
ta.remove();
  });
});

describe('PropuestasView · variantes', () => {
it('variant on desde el slice y folds sin data-act propio', () => {
__resetVariantForTests('A');
__resetPropBizForTests(null);
__resetPackForTests([]);
__resetOutboxForTests([]);
__resetInboxForTests([]);
__resetBizForTests([]);
__resetViewForTests('propuestas');
setVariantSlice('B');
    const { el, root } = mount(<PropuestasView />);
expect(el.querySelectorAll('[data-act="togglePropCard"]').length).toBe(0);
expect(el.querySelector('[data-arg="propCardOut"]')).not.toBeNull();
expect(el.querySelector('.ab-btn.on')).not.toBeNull();
expect(el.querySelector('#propCardPreview')).not.toBeNull();

expect(el.querySelector('#propCardObj.is-collapsed')).not.toBeNull();
expect(el.querySelector('#propCardCall.is-collapsed')).not.toBeNull();
expect(((el.querySelector('#propCardObj .prop-fold-head') as HTMLElement | null) || {} as HTMLElement).getAttribute?.('aria-expanded')).toBe('false');
unmount(el, root);
  });
});

describe('PipelineView · paginación', () => {
it('filtro on desde el slice y paginación suscrita', async () => {
    const { PipelineView } = await import('../pipelineview');
    const { __resetSysstateForTests, setPipeFilterSlice } = await import('../../../store/slices/sysstate');
    const { __resetMiscForTests, setPipeShownSlice } = await import('../../../store/slices/misc');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetUsersForTests } = await import('../../../store/slices/users');
    const { __resetTasksForTests } = await import('../../../store/slices/tasks');
    const { __resetPipeApprovalsForTests } = await import('../../../store/slices/pipeApprovals');
    const { __resetAuthForTests } = await import('../../../store/slices/auth');
    const { __resetViewForTests } = await import('../../../store/slices/view');
__resetSysstateForTests({ pipeFilter: 'mine' });
__resetMiscForTests({ _pipeShown: { nuevo: 80 } });
__resetBizForTests([]);
__resetUsersForTests([]);
__resetTasksForTests([]);
__resetPipeApprovalsForTests([]);
__resetAuthForTests({} as never);
__resetViewForTests('pipeline');
setPipeFilterSlice('mine');
setPipeShownSlice({ nuevo: 80 });
    const { el, root } = mount(<PipelineView />);
expect(el.querySelector('[data-arg="mine"]')).not.toBeNull();
expect(el.querySelector('.btn.btn-mini.on')).not.toBeNull();
unmount(el, root);
  });
});

describe('encontrado por usuario', () => {
  const UID_FILTRO = 'a1b2c3d4-e5f6-a7b8-c9d0-e1f2a3b4c5d6';

  it('PipeFilt: chips foundMe/noOwner + select «Encontrado por…» con roster', () => {
    const { el, root } = mount(<PipeFilt filter="foundMe" myTasks={0} userOpts={[{ id: UID_FILTRO, label: 'Cele' }]} />);
    expect(el.textContent).toContain('Encontrados por mí');
    expect(el.textContent).toContain('Sin dueño');
    const sel = el.querySelector('[data-change-act="pipeOwnerFilterUser"]');
    expect(sel).not.toBeNull();
    expect(sel && (sel as HTMLSelectElement).value).toBe('');
    expect(el.textContent).toContain('Cele');
    unmount(el, root);
  });

  it('PipeFilt sin userOpts (comercial): chips operativos y sin select', () => {
    const { el, root } = mount(<PipeFilt filter="noOwner" myTasks={1} />);
    expect(el.textContent).toContain('Sin dueño');
    expect(el.querySelector('[data-change-act="pipeOwnerFilterUser"]')).toBeNull();
    expect(el.textContent).toContain('1 tareas');
    unmount(el, root);
  });

  it('setPipeFilter + act pipeOwnerFilterUser: acepta foundMe/noOwner/svr:<uuid>, rechaza basura', async () => {
    const { pipeOwnerFilterUser, setPipeFilter } = await import('../comercial');
    const { setPipeFilterSlice, getPipeFilter, __resetSysstateForTests } = await import('../../../store/slices/sysstate');
    __resetSysstateForTests({});
    setPipeFilter('svr:' + UID_FILTRO);
    expect(getPipeFilter()).toBe('svr:' + UID_FILTRO);
    setPipeFilter('basura');
    expect(getPipeFilter()).toBe('all');
    setPipeFilter('foundMe');
    expect(getPipeFilter()).toBe('foundMe');
    setPipeFilter('noOwner');
    expect(getPipeFilter()).toBe('noOwner');
    setPipeFilter('svr:no-es-uuid');
    expect(getPipeFilter()).toBe('all');
    
    setPipeFilterSlice('all');
    const sel = document.createElement('select');
    sel.setAttribute('data-change-act', 'pipeOwnerFilterUser');
    const opt = document.createElement('option');
    opt.value = UID_FILTRO;
    sel.appendChild(opt); 
    sel.value = UID_FILTRO;
    pipeOwnerFilterUser.call(sel);
    expect(getPipeFilter()).toBe('svr:' + UID_FILTRO);
    sel.value = '';
    pipeOwnerFilterUser.call(sel);
    expect(getPipeFilter()).toBe('all');
  });

  it('PipelineView con foundMe: summary «encontrados por mí» + tarjeta con «Encontrado por»', async () => {
    const { PipelineView } = await import('../pipelineview');
    const { __resetSysstateForTests, setPipeFilterSlice } = await import('../../../store/slices/sysstate');
    const { __resetMiscForTests } = await import('../../../store/slices/misc');
    const { __resetBizForTests } = await import('../../../store/slices/biz');
    const { __resetUsersForTests } = await import('../../../store/slices/users');
    const { __resetTasksForTests } = await import('../../../store/slices/tasks');
    const { __resetPipeApprovalsForTests } = await import('../../../store/slices/pipeApprovals');
    const { __resetAuthForTests } = await import('../../../store/slices/auth');
    const { __resetViewForTests } = await import('../../../store/slices/view');
    const { __resetTeamLeadsForTests, mergeTeamLeads, leadKeyOf } = await import('../../../lib/team-leads');
    __resetSysstateForTests({});
    __resetMiscForTests({});
    __resetBizForTests([]);
    __resetTasksForTests([]);
    __resetPipeApprovalsForTests([]);
    __resetAuthForTests({ userId: 'u-me', loggedIn: true });
    __resetViewForTests('pipeline');
    __resetTeamLeadsForTests();
    __resetUsersForTests([{ id: 'u-me', name: 'Cele', role: 'admin', active: true }]);
    setPipeFilterSlice('foundMe');
    const keyLocal = leadKeyOf({ name: 'Loka Mira', city: 'M' });
    mergeTeamLeads([
      { key: keyLocal, ownerId: '', ownerName: '', foundBy: 'u-me', stage: 'nuevo', updated: 50, snap: { name: 'Loka Mira', sector: '', city: 'M', country: '', phone: '', reviews: null, source: '' } },
      { key: 'n:otra|', ownerId: '', ownerName: '', foundBy: 'u-otro', stage: 'nuevo', updated: 60, snap: { name: 'De Otro', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } },
      { key: 'n:solo-srv|me', ownerId: '', ownerName: '', foundBy: 'u-me', stage: 'nuevo', updated: 70, snap: { name: 'Solo Servidor', sector: '', city: '', country: '', phone: '', reviews: null, source: '' } },
    ]);
    try {
      const { el, root } = mount(<PipelineView />);
      
      expect(el.querySelector('#pipeKpiLeads')?.textContent).toBe('2');
      expect(el.querySelector('#pipeKpiLeads')?.parentElement?.textContent).toContain('encontrados por mí');
      expect(el.textContent).toContain('Encontrado por Cele');
      expect(el.textContent).not.toContain('De Otro');
      unmount(el, root);
    } finally {
      __resetTeamLeadsForTests();
    }
  });
});
