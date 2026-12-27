import { lazy } from 'react';

import { registerViewLoader, mountView as mountViewLeaf, onPostMount } from './core/viewmount';

import { publishHarness } from './core/harness';
export { subscribeViews, isViewMounted } from './core/viewmount';

import { buildStaticSelectors } from './domains/sistema/team';
import { fixA11yFormLabels } from './boot-a11y';
onPostMount(() => {
  try {
buildStaticSelectors();
  } catch {
    /* noop */
  }
});
onPostMount(fixA11yFormLabels);

const loaders: Record<string, { load: () => Promise<Record<string, unknown>>; exp: string }> = {
osint: { load: () => import('./domains/intel/osintview'), exp: 'OsintView' },
blockchain: { load: () => import('./domains/sistema/blockchain'), exp: 'BlockchainView' },
apps: { load: () => import('./domains/sistema/appsview'), exp: 'AppsView' },
tools: { load: () => import('./domains/sistema/toolsview'), exp: 'ToolsView' },
clientes: { load: () => import('./domains/sistema/clientesview'), exp: 'ClientesView' },
connect: { load: () => import('./domains/sistema/connectview'), exp: 'ConnectView' },
guia: { load: () => import('./domains/sistema/guiaview'), exp: 'GuiaView' },
auto: { load: () => import('./domains/sistema/autoview'), exp: 'AutoView' },
admin: { load: () => import('./domains/sistema/adminview'), exp: 'AdminView' },
users: { load: () => import('./domains/sistema/usersview'), exp: 'UsersView' },
agenda: { load: () => import('./domains/sistema/agendaview'), exp: 'AgendaView' },
cuenta: { load: () => import('./domains/sistema/cuentaview'), exp: 'CuentaView' },

entrega: { load: () => import('./domains/comercial/deliveryview'), exp: 'DeliveryView' },
pipeline: { load: () => import('./domains/comercial/pipelineview'), exp: 'PipelineView' },
smspool: { load: () => import('./domains/comercial/smspoolview'), exp: 'SmspoolView' },
campanas: { load: () => import('./domains/comercial/campanasview'), exp: 'CampanasView' },
servicios: { load: () => import('./domains/comercial/serviciosview'), exp: 'ServiciosView' },
propuestas: { load: () => import('./domains/comercial/propuestasview'), exp: 'PropuestasView' },
servicio: { load: () => import('./domains/comercial/servicioview'), exp: 'ServicioView' },
ia: { load: () => import('./domains/genera/iaview'), exp: 'IaView' },
media: { load: () => import('./domains/genera/mediaview'), exp: 'MediaView' },
taller: { load: () => import('./domains/genera/tallerview'), exp: 'TallerView' },
webbook: { load: () => import('./domains/genera/webbookview'), exp: 'WebbookView' },
term: { load: () => import('./domains/genera/termview'), exp: 'TermView' },
bots: { load: () => import('./domains/genera/botsview'), exp: 'BotsView' },
shops: { load: () => import('./domains/genera/shopsview'), exp: 'ShopsView' },
webs: { load: () => import('./domains/genera/websview'), exp: 'WebsView' },
analisis: { load: () => import('./domains/intel/analisisview'), exp: 'AnalisisView' },
score: { load: () => import('./domains/intel/scoreview'), exp: 'ScoreView' },
scanners: { load: () => import('./domains/captura/scannersview'), exp: 'ScannersView' },
prospectos: { load: () => import('./domains/captura/prospectosview'), exp: 'ProspectosView' },
mapa: { load: () => import('./domains/captura/mapaview'), exp: 'MapaView' },
datos: { load: () => import('./domains/captura/datosview'), exp: 'DatosView' },
radar: { load: () => import('./domains/captura/radarview'), exp: 'RadarView' },
};
const comps: Record<string, React.LazyExoticComponent<React.ComponentType<unknown>>> = {};

export function viewNames(): string[] {
  return Object.keys(loaders);
}
export function viewComponent(name: string): React.LazyExoticComponent<React.ComponentType<unknown>> | null {
  const e = loaders[name];
  if (!e) return null;
  if (!comps[name]) comps[name] = lazy(() => e.load().then((m) => ({ default: m[e.exp] as React.ComponentType<unknown> })));
  return comps[name];
}

for (const [vname, entry] of Object.entries(loaders)) registerViewLoader(vname, entry.load);

try {
publishHarness({ mountView: mountViewLeaf });
} catch {
  /* noop */
}
