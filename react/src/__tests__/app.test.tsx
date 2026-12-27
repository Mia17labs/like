// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../App';
import { viewNames } from '../viewRegistry';
import { BlockchainView } from '../domains/sistema/blockchain';
import { AppsView } from '../domains/sistema/appsview';
import { ToolsView } from '../domains/sistema/toolsview';
import { ClientesView } from '../domains/sistema/clientesview';
import { ConnectView } from '../domains/sistema/connectview';
import { GuiaView } from '../domains/sistema/guiaview';
import { AutoView } from '../domains/sistema/autoview';
import { AdminView } from '../domains/sistema/adminview';
import { UsersView } from '../domains/sistema/usersview';
import { AgendaView } from '../domains/sistema/agendaview';
import { DeliveryView } from '../domains/comercial/deliveryview';
import { PipelineView } from '../domains/comercial/pipelineview';
import { SmspoolView } from '../domains/comercial/smspoolview';
import { CampanasView } from '../domains/comercial/campanasview';
import { ServiciosView } from '../domains/comercial/serviciosview';
import { PropuestasView } from '../domains/comercial/propuestasview';
import { ServicioView } from '../domains/comercial/servicioview';
import { IaView } from '../domains/genera/iaview';
import { MediaView } from '../domains/genera/mediaview';
import { TallerView } from '../domains/genera/tallerview';
import { WebbookView } from '../domains/genera/webbookview';
import { TermView } from '../domains/genera/termview';
import { BotsView } from '../domains/genera/botsview';
import { ShopsView } from '../domains/genera/shopsview';
import { WebsView } from '../domains/genera/websview';
import { AnalisisView } from '../domains/intel/analisisview';
import { ScoreView } from '../domains/intel/scoreview';
import { OsintView } from '../domains/intel/osintview';
import { ScannersView } from '../domains/captura/scannersview';
import { MapaView } from '../domains/captura/mapaview';
import { DatosView } from '../domains/captura/datosview';
import { RadarView } from '../domains/captura/radarview';
import { CuentaView } from '../domains/sistema/cuentaview';
import { __resetViewForTests } from '../store/slices/view';
import { __resetAuthForTests } from '../store/slices/auth';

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

describe('App (Obj3)', () => {
beforeEach(() => {
    
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
  });
afterEach(() => {
    vi.unstubAllEnvs();
  });
it('shell estático: #ovResults + panel + smm', () => {
    const { el, root } = mount(<App />);
expect((el.querySelector('#ovResults') as HTMLElement | null)?.hidden).toBe(true);
expect(el.querySelector('section.view#view-panel')).not.toBeNull();
expect(el.querySelector('#btnBriefing')).not.toBeNull();
expect(el.querySelector('#panelBody')).not.toBeNull();
expect(el.querySelector('section.view#view-smm')).not.toBeNull();
expect(el.querySelector('#smmProviders')).not.toBeNull();
expect(el.querySelector('#smmCatalog')).not.toBeNull();
unmount(el, root);
  });
it('registry: 34 diferidas + panel/smm = 36 vistas (IA-3 añade prospectos)', () => {
    const names = viewNames().sort();
expect(names.length).toBe(34);
    for (const n of ['blockchain', 'apps', 'tools', 'clientes', 'connect', 'guia', 'auto', 'admin', 'users', 'agenda', 'cuenta', 'entrega', 'pipeline', 'smspool', 'campanas', 'servicios', 'propuestas', 'servicio', 'ia', 'media', 'taller', 'webbook', 'term', 'bots', 'shops', 'webs', 'analisis', 'score', 'osint', 'scanners', 'prospectos', 'mapa', 'datos', 'radar']) {
expect(names).toContain(n);
    }
  });
it('App monta #view-cuenta con Mi cuenta', () => {
    __resetViewForTests('cuenta');
    __resetAuthForTests({ loggedIn: true, userId: 'u1' });
    const c = mount(<CuentaView />);
expect(c.el.querySelector('section.view#view-cuenta')).not.toBeNull();
expect(c.el.textContent).toContain('Mi cuenta');
unmount(c.el, c.root);
  });
it('rinde #ovResults oculto + #view-blockchain', () => {
    const b = mount(<BlockchainView />);
expect(b.el.querySelector('section.view#view-blockchain')).not.toBeNull();
expect(b.el.textContent).toContain('Back to Hub');
unmount(b.el, b.root);
    const checks: Array<[ReactElement, string, string[]]> = [
      [<DeliveryView />, 'section.view#view-entrega', ['#deliveryBizSel', '#deliveryPanel']],
      [<AppsView />, 'section.view#view-apps', ['#appsGrid']],
      [<PipelineView />, 'section.view#view-pipeline', ['#kanban']],
      [<IaView />, 'section.view#view-ia', ['#leadsMo', '#aiProviders']],
      [<ToolsView />, 'section.view#view-tools', ['#toolsSearch', '#toolsGrid']],
      [<AnalisisView />, 'section.view#view-analisis', ['#anaBiz']],
      [<ScannersView />, 'section.view#view-scanners', ['#scanxScope']],
      [<ClientesView />, 'section.view#view-clientes', ['#crmBody']],
      [<ScoreView />, 'section.view#view-score', ['#scoreModelCount', '#scoreTable']],
      [<MapaView />, 'section.view#view-mapa', ['#clfQuery', '#mapa']],
      [<SmspoolView />, 'section.view#view-smspool', ['#smsKey', '#smsLog']],
      [<AutoView />, 'section.view#view-auto', ['#btnAutoToggle', '#autoLogBox']],
      [<AdminView />, 'section.view#view-admin', ['#admAgencyName', '#admAudit']],
      [<UsersView />, 'section.view#view-users', ['#newUserName', '#usersBody']],
      [<CampanasView />, 'section.view#view-campanas', ['#campType', '#campList']],
      [<AgendaView />, 'section.view#view-agenda', ['#agendaBody', '#teamChatLog']],
      [<MediaView />, 'section.view#view-media', ['#mediaPrompt', '#mediaGallery']],
      [<ServiciosView />, 'section.view#view-servicios', ['#svcCatalog', '#roiCloses']],
      [<DatosView />, 'section.view#view-datos', ['#gpRadius', '#btnDedupe']],
      [<TallerView />, 'section.view#view-taller', ['#tallerPackList', '#tallerForm']],
      [<WebbookView />, 'section.view#view-webbook', ['#bkPlatforms', '#webbookBiz']],
      [<ShopsView />, 'section.view#view-shops', ['#shopPlatforms', '#shopMockGrid']],
      [<PropuestasView />, 'section.view#view-propuestas', ['#propBiz', '#waText']],
      [<OsintView />, 'section.view#view-osint', ['#osintDnsQ', '#osintLinkBtns']],
      [<TermView />, 'section.view#view-term', ['#termInput', '#termChatList']],
      [<BotsView />, 'section.view#view-bots', ['#botsList', '#botsForm']],
      [<WebsView />, 'section.view#view-webs', ['#webBiz', '#webChatInput']],
      [<ConnectView />, 'section.view#view-connect', ['#apiGate-mistral', '#extProvidersGrid']],
      [<ServicioView />, 'section.view#view-servicio', ['#servScope', '#servResults']],
      [<RadarView />, 'section.view#view-radar', ['#btnScan', '#radarBlips', '#radarDesc', '#radarWrap']],
      [<GuiaView />, 'section.view#view-guia', ['#g0']],
    ];
    for (const [node, section, ids] of checks) {
      const { el, root } = mount(node);
expect(el.querySelector(section)).not.toBeNull();
      for (const id of ids) expect(el.querySelector(id)).not.toBeNull();
unmount(el, root);
    }

    const aw = mount(<AppsView />);
expect(aw.el.querySelector('.app-card')).not.toBeNull();
expect(aw.el.textContent).toContain('Genera en Taller');
unmount(aw.el, aw.root);
    const texts: Array<[ReactElement, string[]]> = [
      
      [<PipelineView />, ['Arrastra una tarjeta de columna a otra']],
      [<AnalisisView />, ['Sin análisis todavía']],
      [<ScannersView />, ['Contacto 30s']],
      [<ClientesView />, ['Sin clientes aún']],
    ];
    for (const [node, needles] of texts) {
      const { el, root } = mount(node);
      for (const n of needles) expect(el.textContent).toContain(n);
unmount(el, root);
    }
  });
});
