import { useView } from '../../store/slices/view';

import { useAppsExport } from '../../store/slices/appstate';
import { useTaller } from '../../store/slices/taller';

import { tallerCtx } from './ops';

import { getBrandIcon, getDomainFavicon } from './brands';

import { getTaller, syncTallerFromS } from '../../store/slices/taller';
import { useMedia } from '../../store/slices/media';
import { AppsPreview, AppsActions, AppsGrid, type AppSnap, type AppItem } from './misc';
import { APP_CATALOG } from './apps';
import { callHelpToggle } from './help';

import { getAppsExport } from '../../store/slices/appstate';

import { tallerPackData } from '../comercial/services-run';

function buildSnap(): AppSnap | null {

  let t = null;
  try {
syncTallerFromS();
t = getTaller() || null;
  } catch { /* noop */ }
  let snap: AppSnap | null = getAppsExport() || null;
  if (t && t.lastPlain) {
    const pack = tallerPackData();

    const ctx = tallerCtx();
snap = {
title: ((pack && pack.title) || 'Taller') + ' · ' + ((ctx && ctx.name) || ''),
plain: t.lastPlain,
html: t.lastHtml || t.menuHtml || '',
packId: t.pack ?? undefined,
at: Date.now(),
source: 'taller',
    };
  }
  return snap || getAppsExport() || null;
}

interface _AppRow { id?: string; name?: string; logo?: string; domain?: string }
function logoSrcFor(app: _AppRow): string {

  let logoSrc: string = app.logo || '';
  if (!logoSrc) logoSrc = getBrandIcon(app.id || app.name, { size: 64 }) || '';
  if (!logoSrc && app.domain) logoSrc = getDomainFavicon(app.domain, { size: 64, label: app.name });
  if (!logoSrc && app.domain) logoSrc = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(app.domain) + '&sz=64';
  return logoSrc;
}

export function AppsView(): React.JSX.Element {
  const view = useView();
useAppsExport();
useTaller();
useMedia();
  const snap = buildSnap();
  const hasSnap = !!(snap && (snap.plain || snap.html));
  const apps: AppItem[] = APP_CATALOG.map((app) => ({
id: app.id,
name: app.name,
desc: app.desc,
use: app.use,
open: app.open,
color: app.color,
icon: app.icon,
logoSrc: logoSrcFor(app),
exportable: hasSnap,
  }));
  return (
    <section className={view === 'apps' ? 'view active' : 'view'} id="view-apps">
<div className="view-head">
<h2>
Apps del equipo{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="apps"
data-help-key="apps"
aria-label="Ayuda: Apps del equipo"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Abre la herramienta externa y exporta entregables de Taller, Webs o Media (texto, HTML, imágenes).</p>
</div>
<div className="apps-layout">
<div className="card card-pad apps-export-hub">
<div className="card-title">Exportar último entregable</div>
<p className="card-sub" id="appsExportHint">
{snap && snap.plain ? 'Listo para exportar a tu herramienta.' : 'Genera en Taller / Webs / Fotos y vuelve aquí.'}
</p>
<div id="appsExportPreview" className="apps-export-preview"><AppsPreview snap={snap} /></div>
<div className="ds-export-row u-mt12" id="appsExportActions"><AppsActions hasSnap={hasSnap} /></div>
</div>
<div className="apps-grid" id="appsGrid"><AppsGrid apps={apps} /></div>
</div>
</section>
  );
}
