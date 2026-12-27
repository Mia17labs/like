// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { BlockchainView } from '../domains/sistema/blockchain';
import { AppsView } from '../domains/sistema/appsview';
import { ToolsView } from '../domains/sistema/toolsview';
import { PanelView } from '../domains/sistema/panelview';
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
import { SmmView } from '../domains/genera/smmview';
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

const cases: Array<[string, () => React.JSX.Element]> = [
  ['view-blockchain', BlockchainView],
  ['view-apps', AppsView],
  ['view-tools', ToolsView],
  ['view-panel', PanelView],
  ['view-clientes', ClientesView],
  ['view-connect', ConnectView],
  ['view-guia', GuiaView],
  ['view-auto', AutoView],
  ['view-admin', AdminView],
  ['view-users', UsersView],
  ['view-agenda', AgendaView],
  ['view-entrega', DeliveryView],
  ['view-pipeline', PipelineView],
  ['view-smspool', SmspoolView],
  ['view-campanas', CampanasView],
  ['view-servicios', ServiciosView],
  ['view-propuestas', PropuestasView],
  ['view-servicio', ServicioView],
  ['view-ia', IaView],
  ['view-media', MediaView],
  ['view-smm', SmmView],
  ['view-taller', TallerView],
  ['view-webbook', WebbookView],
  ['view-term', TermView],
  ['view-bots', BotsView],
  ['view-shops', ShopsView],
  ['view-webs', WebsView],
  ['view-analisis', AnalisisView],
  ['view-score', ScoreView],
  ['view-osint', OsintView],
  ['view-scanners', ScannersView],
  ['view-mapa', MapaView],
  ['view-datos', DatosView],
  ['view-radar', RadarView],
];

function mount(node: ReactElement): { el: HTMLDivElement; root: ReturnType<typeof createRoot> } {
  const el = document.createElement('div');
document.body.appendChild(el);
  const root = createRoot(el);
act(() => { root.render(node); });
  return { el, root };
}

describe('viewsmoke (34 vistas)', () => {
  for (const [id, View] of cases) {
it(id, () => {
      const { el, root } = mount(<View />);
expect(el.querySelector('#' + id)).not.toBeNull();
act(() => { root.unmount(); });
el.remove();
    });
  }
});
