import { Suspense, useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import { createPortal } from 'react-dom';
import { viewComponent, subscribeViews, isViewMounted } from './viewRegistry';
import { ViewErrorBoundary } from './domains/sistema/errorboundary';
import { PreviewModal } from './domains/sistema/modalsview';
import { PlaceCard } from './domains/captura/placecard';
import { usePlaceCardUi, closePlaceCardUi } from './store/slices/placeCardUi';
import { MailComposeHost } from './domains/comercial/mailcompose';

import { DiagModalPortal } from './domains/sistema/ops';

import { Win98Host } from './domains/genera/win98menu';

import { ToastHost } from './domains/sistema/toast-body';

import { CityMountHost } from './domains/captura/city-parts';

import { MpickShellHost, MpickSlotsHost } from './domains/genera/mpick';

import { PanelView } from './domains/sistema/panelview';

import { OvResults, type OvEl, type OvState } from './domains/io/OvResults';
import { useOvView } from './store/slices/misc';
function ovViewState(v: unknown): OvState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Partial<OvState>;
  if (s.kind === 'querying') return { kind: 'querying' };
  if (s.kind === 'host' && typeof s.host === 'string') return { kind: 'host', host: s.host };
  if (s.kind === 'results' && Array.isArray(s.els)) {
    return { kind: 'results', els: s.els.filter((e): e is OvEl => !!e && typeof e === 'object') };
  }
  if (s.kind === 'error') return { kind: 'error', message: typeof s.message === 'string' ? s.message : '' };
  return null;
}
function OvResultsBox(): React.JSX.Element {
  const st = ovViewState(useOvView());
  return (
    <div id="ovResults" hidden={!st}>
{st ? <OvResults state={st} /> : null}
</div>
  );
}

import { HelpTip, positionTooltip, getHelpAnchor, type HelpEntry } from './domains/sistema/help';
import { useHelpTipView } from './store/slices/misc';
function helpTipState(v: unknown): { entry: HelpEntry; key: string; place: string } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { entry?: unknown; key?: unknown; place?: unknown };
  if (!o.entry || typeof o.entry !== 'object') return null;
  return { entry: o.entry as HelpEntry, key: typeof o.key === 'string' ? o.key : '', place: typeof o.place === 'string' ? o.place : 'bottom' };
}
function HelpPortalHost(): React.JSX.Element | null {
  const st = helpTipState(useHelpTipView());
  const ref = useRef<HTMLDivElement | null>(null);
useLayoutEffect(() => {
    const portal = ref.current;
    if (!portal) return;
    if (!st) {
portal.setAttribute('hidden', '');
      return;
    }
portal.removeAttribute('hidden');
    const tip = portal.firstElementChild as HTMLElement | null;
    const anchor = getHelpAnchor();
    if (!tip || !anchor) return;
positionTooltip(tip, anchor, st.place);
    try {
anchor.setAttribute('aria-expanded', 'true');
anchor.setAttribute('aria-describedby', 'helpTooltip');
    } catch {
      /* noop */
    }
  });
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div id="helpTooltipPortal" ref={ref}>
{st ? <HelpTip entry={st.entry} /> : null}
</div>,
document.body,
  );
}

import { SmmView } from './domains/genera/smmview';

function LazyView({ name }: { name: string }): React.JSX.Element | null {
  const [, force] = useReducer((x: number) => x + 1, 0);

useEffect(() => {
    const off = subscribeViews(() => force());
    return off;
  }, []);
  const C = viewComponent(name);
  if (!C || !isViewMounted(name)) return null;
  return (
    <ViewErrorBoundary view={name}>
<Suspense fallback={null}>
<C />
</Suspense>
</ViewErrorBoundary>
  );
}

export function App(): React.JSX.Element {
  const placeUi = usePlaceCardUi();
  return (
    <ViewErrorBoundary view="app">
<OvResultsBox />
<LazyView name="blockchain" />
<LazyView name="entrega" />
<LazyView name="apps" />
<LazyView name="pipeline" />
<LazyView name="ia" />
<LazyView name="tools" />
<LazyView name="analisis" />
<LazyView name="scanners" />
<PanelView />
<LazyView name="clientes" />
<LazyView name="score" />
<LazyView name="mapa" />
<LazyView name="smspool" />
<LazyView name="auto" />
<LazyView name="admin" />
<LazyView name="users" />
<LazyView name="campanas" />
<LazyView name="agenda" />
<LazyView name="media" />
<SmmView />
<LazyView name="servicios" />
<LazyView name="datos" />
<LazyView name="taller" />
<LazyView name="webbook" />
<LazyView name="shops" />
<LazyView name="propuestas" />
<LazyView name="osint" />
<LazyView name="term" />
<LazyView name="bots" />
<LazyView name="radar" />
<LazyView name="prospectos" />
<LazyView name="webs" />
<LazyView name="connect" />
<LazyView name="guia" />
<LazyView name="servicio" />
<LazyView name="cuenta" />
<PreviewModal />
<PlaceCard biz={placeUi.biz} onClose={closePlaceCardUi} />
<MailComposeHost />
<DiagModalPortal />
<HelpPortalHost />
<Win98Host />
<ToastHost />
<CityMountHost />
<MpickShellHost />
<MpickSlotsHost />
</ViewErrorBoundary>
  );
}
