import { mpickRootFromNode, positionMpickDrop, mpickDropEl, fillMpickList, fillMpickBrandFilters, closeAllMpick, setMpickValue, toggleMpickVista, saveMpickPrefsFromRoot, openMpick, onProv, onFam, bestFreeAgentModel, mpickUidOf } from './mpick';

import { getMpickQ, setMpickQ } from '../../store/slices/mpickUi';
function _qOf(root: HTMLElement | null): string {
  try {
    return getMpickQ(mpickUidOf(root));
  } catch {
    return '';
  }
}
import { setMultiVals, toggleMultiVal, getMultiVals } from './models';
import { toast } from '../../lib/dom';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { toggleModelFav as toggleModelFavDirect } from '../../store/slices/modelFavs';
import { modelDisplayNameData as modelDisplayName } from './ai-run';
import { $$ } from '../../lib/dom';
import { cleanModelTitle } from './models';

let __mpickBound = 0;
export function bindModelPickersOnce() {
    if (__mpickBound)
        return;
__mpickBound = 1;
document.addEventListener('mousedown', function (e: MouseEvent) {
        const t = e.target as Element | null;
        if (!t || !t.closest)
            return;
        if (t.closest('[data-mpick-close]')) {
e.preventDefault();
e.stopPropagation();
closeAllMpick();
            return;
        }
        if (t.closest('[data-mpick-reset]') || t.closest('.mpick-chip-clear')) {
            const root = mpickRootFromNode(t);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
setMultiVals(root, 'work', []);
setMultiVals(root, 'tier', []);
setMultiVals(root, 'brand', []);

setMpickQ(mpickUidOf(root), '');
fillMpickBrandFilters(root as unknown as HTMLElement);
fillMpickList(root as unknown as HTMLElement, '');
positionMpickDrop(root);
            return;
        }
        const rmW = t.closest('[data-remove-work]');
        if (rmW) {
            const root = mpickRootFromNode(rmW);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const v = rmW.getAttribute('data-remove-work') || '';
            const arr = getMultiVals(root, 'work');
            const idx = arr.indexOf(v);
            if (idx >= 0)
arr.splice(idx, 1);
setMultiVals(root, 'work', arr);

fillMpickBrandFilters(root as unknown as HTMLElement);

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        const rmT = t.closest('[data-remove-tier]');
        if (rmT) {
            const root = mpickRootFromNode(rmT);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const v = rmT.getAttribute('data-remove-tier') || '';
            const arr = getMultiVals(root, 'tier');
            const idx = arr.indexOf(v);
            if (idx >= 0)
arr.splice(idx, 1);
setMultiVals(root, 'tier', arr);

fillMpickBrandFilters(root as unknown as HTMLElement);

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        const rmB = t.closest('[data-remove-brand]');
        if (rmB) {
            const root = mpickRootFromNode(rmB);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const v = rmB.getAttribute('data-remove-brand') || '';
            const arr = getMultiVals(root, 'brand');
            const idx = arr.indexOf(v);
            if (idx >= 0)
arr.splice(idx, 1);
setMultiVals(root, 'brand', arr);

fillMpickBrandFilters(root as unknown as HTMLElement);

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        
        const favBtn = t.closest('[data-mpick-fav]');
        if (favBtn) {
            const root = mpickRootFromNode(favBtn);
e.preventDefault();
e.stopPropagation();
            const id = String(favBtn.getAttribute('data-arg') || '');
            if (id) {
              try {
                toggleModelFavDirect(id);
              } catch (e) {
safeCatchDirect(e, 'mpick:fav');
              }
              try {
                persistDebouncedDirect();
              } catch (e) {
safeCatchDirect(e, 'mpick:fav');
              }
              if (root) {
                try {
fillMpickList(root as unknown as HTMLElement, _qOf(root));
                } catch (e) {
safeCatchDirect(e, 'mpick:fav');
                }
              }
            }
            return;
        }
        if (t.closest('[data-mpick-vista]') || t.closest('.mpick-vista-toggle')) {
e.preventDefault();
e.stopPropagation();
toggleMpickVista();

            const r = t.closest('.mpick') ? t.closest('.mpick') : mpickRootFromNode(t);
            if (r)
positionMpickDrop(r as unknown as HTMLElement);
            return;
        }
        if (t.closest('[data-mpick-save]') || t.closest('.mpick-save-pref')) {
            const root = mpickRootFromNode(t);
            if (root) {
e.preventDefault();
e.stopPropagation();
saveMpickPrefsFromRoot(root);
            }
            return;
        }
        const workBtn = t.closest('.mpick-work');
        if (workBtn) {
            const root = mpickRootFromNode(workBtn);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const wv = workBtn.getAttribute('data-work') || 'all';
toggleMultiVal(root, 'work', wv);

fillMpickBrandFilters(root as unknown as HTMLElement);

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        const brandBtn = t.closest('.mpick-rail-item') || t.closest('.mpick-brand-check') || t.closest('.mpick-brand');
        if (brandBtn) {
            const root = mpickRootFromNode(brandBtn);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const brandVal = brandBtn.getAttribute('data-brand') || '';
            const inp = brandBtn.querySelector('input[data-brand]');
            const bv = (inp ? inp.getAttribute('data-brand') : brandVal) || '';

            if (!bv) {
setMultiVals(root, 'brand', []);
            }
            else {
toggleMultiVal(root, 'brand', bv);
            }

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        const agentGo = t.closest('[data-mpick-agent-go]') || t.closest('.mpick-agent-strip');
        if (agentGo && (t.closest('.mpick') || t.closest('.mpick-drop'))) {
            const root = mpickRootFromNode(t);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const id = bestFreeAgentModel();

setMultiVals(root, 'work', ['biz']);
setMultiVals(root, 'tier', ['free']);

fillMpickBrandFilters(root as unknown as HTMLElement);
fillMpickList(root as unknown as HTMLElement, '');
setMpickValue(root, id);
toast('Agente gratis: ' + cleanModelTitle(modelDisplayName(id)));
            return;
        }
        const segBtn = t.closest('.mpick-seg-btn');
        if (segBtn) {
            const root = mpickRootFromNode(segBtn);
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();
            const tv = segBtn.getAttribute('data-tier') || 'all';
toggleMultiVal(root, 'tier', tv);

fillMpickBrandFilters(root as unknown as HTMLElement);

fillMpickList(root as unknown as HTMLElement, _qOf(root));
positionMpickDrop(root);
            return;
        }
        const item = t.closest('.mpick-item');
        if (item) {

e.preventDefault();
            return;
        }
        const btn = t.closest('.mpick-btn');
        if (btn) {
            const root = btn.closest('.mpick') as HTMLElement | null;
            if (!root)
                return;
e.preventDefault();
e.stopPropagation();

            if (root.classList.contains('open'))
closeAllMpick();
            else
openMpick(root);
            return;
        }
        if (!t.closest('.mpick-drop') && !t.closest('.mpick')) {
closeAllMpick();
        }
    }, true);

document.addEventListener('click', function (e: MouseEvent) {
        const t = e.target as Element | null;
        if (!t || !t.closest)
            return;

        const fam = t.closest('.mpick-casc-item[data-mp-fam]');
        const prv = !fam ? t.closest('.mpick-casc-item[data-mp-prov-only]') : null;
        if (fam || prv) {
            const navRoot = mpickRootFromNode(fam || prv);
            if (!navRoot) return;
e.preventDefault();
e.stopPropagation();
            if (fam) {
onFam(navRoot as unknown as HTMLElement)((fam as Element).getAttribute('data-mp-prov') || '', (fam as Element).getAttribute('data-mp-fam') || '');
            } else if (prv) {
onProv(navRoot as unknown as HTMLElement)((prv as Element).getAttribute('data-mp-prov-only') || '');
            }
            return;
        }
        const item = t.closest('.mpick-item');
        if (!item)
            return;
        const root = mpickRootFromNode(item);
        if (!root)
            return;
e.preventDefault();
e.stopPropagation();
setMpickValue(root, item.getAttribute('data-id') ?? undefined);
    }, true);
document.addEventListener('input', function (e: Event) {
        const t = e.target as HTMLInputElement | null;
        if (!t || !t.classList || !t.classList.contains('mpick-search'))
            return;
        const root = mpickRootFromNode(t);
        if (!root)
            return;
fillMpickList(root as unknown as HTMLElement, t.value);

    });
document.addEventListener('keydown', function (e: KeyboardEvent) {
        if (e.key === 'Escape')
closeAllMpick();
    });
    let _mpickReposT = 0;
window.addEventListener('resize', function () {
        if (_mpickReposT)
cancelAnimationFrame(_mpickReposT);
_mpickReposT = requestAnimationFrame(function () {
$$('.mpick.open').forEach(function (root: Element) {
                const drop = mpickDropEl(root) as Element & { __mpickPosKey?: string } | null;
                if (drop)
drop.__mpickPosKey = '';
positionMpickDrop(root);
            });
        });
    });

window.addEventListener('scroll', function (e: Event) {
        const t = e.target as Element | null;
        if (t && t.closest && t.closest('.mpick-drop, .mpick-list, .mpick-rail'))
            return;
        if (_mpickReposT)
cancelAnimationFrame(_mpickReposT);
_mpickReposT = requestAnimationFrame(function () {
$$('.mpick.open').forEach(function (root: Element) {
                const drop = mpickDropEl(root) as Element & { __mpickPosKey?: string } | null;
                if (drop)
drop.__mpickPosKey = '';
positionMpickDrop(root);
            });
        });
    }, true);
}
