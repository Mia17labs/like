import { useEffect, useMemo } from 'react';
import { useView } from '../../store/slices/view';

import { bizById } from '../intel/domain';

import { useDeliveryBiz, setDeliveryBizSlice } from '../../store/slices/deliveryBiz';
import { useBiz } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { DeliveryPanel, DeliveryEmpty, DeliveryBizOptions } from './comercial';
import { DELIVERY_STEPS } from './delivery';
import { deliveryProgressOf } from './delivery';
import { callHelpToggle } from '../sistema/help';

type _DelBiz = BizItem & { delivery?: { done?: Record<string, boolean>; note?: string } };

export function DeliveryView(): React.JSX.Element {
  const view = useView();
  const sel = useDeliveryBiz();
  const biz = useBiz();

  const won = useMemo(() => biz.filter((b) => b && b.stage === 'ganado'), [biz]);
  const cur = sel || (won[0] && won[0].id) || null;
  const b: _DelBiz | null = biz.find((x) => x && String(x.id) === String(cur)) || null;
useEffect(() => {
    if (!sel && won[0] && won[0].id) setDeliveryBizSlice(won[0].id);
    if (b) {
      if (!b.delivery) b.delivery = { done: {}, note: '' };
      if (!b.delivery.done) b.delivery.done = {};
    }
  }, [b, cur, sel, won]);
  const d = ((b && b.delivery) || { done: {} }) as { done: Record<string, boolean>; note?: string };
  const p = b ? deliveryProgressOf({ ...b, delivery: d }, DELIVERY_STEPS) : null;
  return (
    <section className={view === 'entrega' ? 'view active' : 'view'} id="view-entrega">
<div className="view-head">
<h2>
Entrega al cliente{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e: React.MouseEvent<HTMLButtonElement>) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="entrega"
data-help-key="entrega"
aria-label="Ayuda: Entrega al cliente"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>Checklist real de onboarding. Un cliente ganado no está cerrado hasta completar la entrega.</p>
</div>
<div className="card card-pad u-mb16">
<label htmlFor="deliveryBizSel">Cliente ganado</label>
<select
id="deliveryBizSel"
className="input"
value={cur || ''}
onChange={(e) => setDeliveryBizSlice(e.target.value)}
        >
<DeliveryBizOptions opts={won.map((x) => ({ id: String(x.id), name: String(x.name) }))} />
</select>
</div>
<div className="card card-pad" id="deliveryPanel">
{b && p ? (
          <DeliveryPanel
name={b.name ?? ''}
done={p.done}
total={p.total}
pct={p.pct}
steps={DELIVERY_STEPS.map((s) => ({ id: s.id, label: s.label, on: !!d.done[s.id], bizId: b.id as string }))}
          />
        ) : (
          <DeliveryEmpty />
        )}
</div>
</section>
  );
}

import { touchBizSlice } from '../../store/slices/biz';

import { ensureBizOpsData as ensureBizOpsDataDirect } from '../sistema/ops-run';
function ensureBizOpsData(b: DeliveryBiz): void {
  try {
ensureBizOpsDataDirect(b as Parameters<typeof ensureBizOpsDataDirect>[0]);
  } catch { /* sin ops-run: noop */ }
}
export interface DeliveryBiz {
delivery?: { done?: Record<string, unknown>; note?: string };
}
export function deliveryEnsure(b: DeliveryBiz) {
ensureBizOpsData(b);
    if (!b.delivery)
b.delivery = {
done: {},
note: ''
        };
    if (!b.delivery.done)
b.delivery.done = {};
}

export function deliveryToggle(bizId: string, stepId: string) {
    const b = bizById(bizId) as _DelBiz | null;
    if (!b)
        return;
deliveryEnsure(b);

    const dl = b.delivery;
    if (!dl || !dl.done) return;
dl.done[stepId] = !dl.done[stepId];
persistDebounced();
touchBizSlice();
}
export function deliveryProgress(b: DeliveryBiz) {
deliveryEnsure(b);
    return deliveryProgressOf(b, DELIVERY_STEPS);
}
export function renderDeliveryPanel(_bizId?: string) {
    /* */
}
export function deliveryToggleFromEl(this: unknown) {
    const el = this as Element | null;
    const raw = el?.getAttribute('data-args') as string;
    try {
        const a = JSON.parse(raw);
deliveryToggle(a[0], a[1]);
    }
    catch (e) {
        if (typeof safeCatch === 'function')
safeCatch(e, 'delivery');
    }
}

import { registerAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { persistDebounced } from '../../lib/persist';
registerAct('deliveryToggleFromEl', deliveryToggleFromEl);
