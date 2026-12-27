const CATS = [
'All',
'Ads de pago',
'Orgánico / SEO',
'Mensaje (WA / Email)',
'Local / GBP',
'Temporada',
'IA creativa',
];
const CAT_VALS = ['all', 'ads', 'organic', 'msg', 'local', 'season', 'ai'];

import { useView } from '../../store/slices/view';

import { useCampFilter, setCampFilterSlice } from '../../store/slices/campFilter';

import { useCampaigns } from '../../store/slices/campaigns';
import { useBiz } from '../../store/slices/biz';
import { CampCatalog, CampList, CampTypeOptions, CampPlan, type CampPlanState } from './comercial';

import { useCampPlanView } from '../../store/slices/misc';
function campPlanState(v: unknown): CampPlanState | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as { kind?: unknown; plan?: unknown; message?: unknown };
  if (o.kind === 'loading') return { kind: 'loading' };
  if (o.kind === 'plan' && typeof o.plan === 'string') return { kind: 'plan', plan: o.plan };
  if (o.kind === 'error' && typeof o.message === 'string') return { kind: 'error', message: o.message };
  return null;
}
import { BizOptions } from '../sistema/misc';
import { sortByReal } from '../sistema/bizpred';

import { CAMP_TYPES, campTypeById, campTypeLogoSrc, type CampType } from './camptypes';
import { callHelpToggle } from '../sistema/help';

import { campPickType, campCreate, campSetStatus, campOpenPlatform, campDelete } from './comercial';
function pickCampType(id: string): void {
campPickType(id);
}

function createCamp(withAi: boolean): void {
campCreate(withAi);
}

function campAction(name: string, ...args: unknown[]): void {
  if (name === 'campSetStatus') campSetStatus(args[0] as string | undefined, args[1] as string | undefined);
  else if (name === 'campOpenPlatform') campOpenPlatform(args[0] as string);
  else if (name === 'campDelete') campDelete(args[0] as string);
}

export function CampanasView(): React.JSX.Element {
  const view = useView();
  const filt = useCampFilter() || 'all';

  const campPlan = campPlanState(useCampPlanView());
  const campaigns = useCampaigns();
  const biz = useBiz();
  const cat = filt;
  const catalog = CAMP_TYPES.filter((c: CampType) => cat === 'all' || c.cat === cat).map((c: CampType) => ({
id: c.id, name: c.name, platform: c.platform, desc: c.desc, steps: c.steps, logo: campTypeLogoSrc(c),
  }));
  const list = campaigns.slice().sort((a, b) => (b.created || 0) - (a.created || 0)).map((c) => {
    const t = campTypeById(c.typeId) || ({} as Partial<CampType>);
    const b = c.bizId ? biz.find((x) => x && String(x.id) === String(c.bizId)) : null;
    return {
id: c.id as string, title: c.title || t.name || 'Campaña', platform: t.platform || '',
typeName: t.name || '',
bizName: b ? b.name : '', budget: c.budget || 0, days: c.days || 0,
status: c.status || 'borrador', plan: c.plan || '',
    };
  });
  return (
    <section className={view === 'campanas' ? 'view active' : 'view'} id="view-campanas">
<div className="view-head">
<h2>
Campañas de marketing{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="campanas"
data-help-key="campanas"
aria-label="Ayuda: Campañas"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Plantillas de campañas reales (Google Ads, Meta, email, WhatsApp, SEO local…) listas para adaptar a un
          negocio de la cartera y generar el plan con IA.
        </p>
</div>

<div className="camp-filters" id="campFilters">
{CATS.map((c, i) => (
          <button
key={c}
type="button"
className={'svc-fbtn' + (CAT_VALS[i] === filt ? ' on' : '')}
data-camp-cat={CAT_VALS[i]}
onClick={() => setCampFilterSlice(CAT_VALS[i])}
          >
{c}
</button>
        ))}
</div>

<div className="camp-layout">
<div>
<div className="card card-pad u-mb14">
<div className="card-title">Catálogo de campañas</div>
<div className="card-sub">Elige un tipo, asócialo a un lead y genera el plan de ejecución con IA.</div>
<div className="camp-catalog" id="campCatalog"><CampCatalog list={catalog} onPick={pickCampType} /></div>
</div>
</div>
<div>
<div className="card card-pad u-mb14">
<div className="card-title">Nueva campaña</div>
<div className="prop-field">
<label htmlFor="campType">Tipo</label>
<select id="campType" className="input">
<CampTypeOptions list={CAMP_TYPES.map((c: CampType) => ({ id: c.id, name: c.name }))} />
</select>
</div>
<div className="prop-field">
<label htmlFor="campBiz">Business (opcional)</label>
<select id="campBiz" className="input" defaultValue="">
<option value="">— Sin negocio —</option>
<BizOptions list={sortByReal(biz).map((b) => ({ id: b.id, name: b.name, reviews: b.reviews || 0 }))} />
</select>
</div>
<div className="prop-field">
<label htmlFor="campBudget">Presupuesto estimado (€)</label>
<input type="number" id="campBudget" className="input" defaultValue="150" min="0" step="10" />
</div>
<div className="prop-field">
<label htmlFor="campDays">Duración (días)</label>
<input type="number" id="campDays" className="input" defaultValue="14" min="1" max="90" />
</div>
<div className="prop-field">
<label htmlFor="campChannel">Canal principal</label>
<select id="campChannel" className="input" defaultValue="google">
<option value="google">Google Ads</option>
<option value="meta">Meta Ads</option>
<option value="tiktok">TikTok Ads</option>
<option value="wa">WhatsApp</option>
<option value="email">Email</option>
<option value="seo">SEO / Contenido</option>
<option value="gbp">Google Business</option>
</select>
</div>
<div className="prop-field">
<label htmlFor="campNotes">Notas / objetivo</label>
<textarea
id="campNotes"
className="input"
rows={2}
placeholder="Ej: 15 leads cualificados para el Pack Ficha 249€"
aria-label="Ej: 15 leads cualificados para el Pack Ficha 249€"
              ></textarea>
</div>
<div className="u-row-mt10">
<button type="button" className="btn btn-primary" id="btnCampCreate" onClick={() => createCamp(false)}>
Crear campaña
              </button>
<button type="button" className="btn" id="btnCampAI" onClick={() => createCamp(true)}>
Plan con IA
              </button>
</div>
<div id="campAiOut" className="camp-ai-out" hidden>{campPlan ? <CampPlan state={campPlan} /> : null}</div>
</div>
<div className="card card-pad">
<div className="card-title">Mis campañas</div>
<div className="card-sub">Estado local · listas para ejecutar fuera (Ads Manager, EmailJS, WA).</div>
<div id="campList"><CampList
list={list}
onStatus={(id, st) => campAction('campSetStatus', id, st)}
onOpen={(id) => campAction('campOpenPlatform', id)}
onDelete={(id) => campAction('campDelete', id)}
            /></div>
</div>
</div>
</div>
</section>
  );
}
