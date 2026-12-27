import { getPack, setPackSlice } from '../../store/slices/pack';
import { setPropBizSlice } from '../../store/slices/propBiz';
import { setPackBizSlice } from '../../store/slices/packBiz';
import { showView as showViewData } from '../sistema/hub-run';
import { resolveAct } from '../../lib/events';
import { safeCatch as safeCatchDirect } from '../../lib/utils';

function safe(e: unknown): void {
  try {
safeCatchDirect(e, 'proposals');
  } catch {
    /* noop */
  }
}

function renderProposals(): void {
  try {
    const f = resolveAct('renderProposals');
    if (f) (f as (...a: unknown[]) => void)();
  } catch (e) {
safe(e);
  }
}

export function goProposalForData(id?: unknown): void {
  try {
setPropBizSlice(id);
  } catch (e) {
safe(e);
  }
  try {
    if (!getPack().length) setPackSlice(['web-pro', 'gbp', 'repu']);
  } catch (e) {
safe(e);
  }
  try {
setPackBizSlice(id);
  } catch (e) {
safe(e);
  }
  try {
showViewData('propuestas');
  } catch (e) {
safe(e);
  }

  try {
renderProposals();
  } catch (e) {
safe(e);
  }
}
