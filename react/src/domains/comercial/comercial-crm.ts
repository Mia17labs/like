import { _qs, _qsa, _toast } from './comercial-base';
import { esc, downloadBlob } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import { bizById as _bizById } from '../intel/domain';
import { deleteTeamLeads } from '../../lib/team-leads';
import {
crmListData as _crmListData,
openDetailData as _openDetailData,
saveDetailData as _saveDetailData,
removeBizData as _removeBizData,
exportJSONData as _exportJSONData,
exportCSVData as _exportCSVData,
importRowsData as _importRowsData,
} from './crm-run';
import { setPropTemplateSlice as _setPropTemplateSlice, getPropTemplate as _getPropTemplate, getPropAiModel as _getPropAiModel, setDossierViewSlice as _setDossierViewSlice, setCampPlanViewSlice as _setCampPlanViewSlice } from '../../store/slices/misc';
import { renderRichHtml } from '../../lib/sanitize';
export function aiBodyHtml(body: string): string {
  return '<p>' + esc(String(body)).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
}
export function crmList() {
  return _crmListData({
q: (((_qs('#crmSearch') as HTMLInputElement | null)?.value) || '').trim().toLowerCase(),
sort: (((_qs('#crmSort') as HTMLInputElement | null)?.value) || 'prob'),
cc: (((_qs('#crmCountry') as HTMLInputElement | null)?.value) || 'ALL'),
minP: (((_qs('#crmMinScore') as HTMLInputElement | null)?.value) || '0'),
  });
}
export function crmOpenDetail(id?: string): void {
  const r = _openDetailData(id || '');
  const box = _qs('#crmDetail');
  if (!r.found) {
    if (box) box.hidden = true;
    _setDossierViewSlice(null);
    return;
  }
  
  if (box) box.hidden = true;
  _setDossierViewSlice(null);
  const open = resolveAct('openPlaceCard');
  if (typeof open === 'function') {
    
    const did = String((r.detail as { id?: unknown } | null | undefined)?.id || '');
    const full = (_bizById(did) || r.detail) as { [k: string]: unknown };
    open(full);
  }
}
export function crmSaveDetail(id?: string, data?: { phone?: string; email?: string; website?: string; notes?: string }): void {
  if (!data) {
_saveDetailData(id || '', {
phone: (((_qs('#crmEdPhone') as HTMLInputElement | null)?.value) || '').trim(),
email: (((_qs('#crmEdEmail') as HTMLInputElement | null)?.value) || '').trim(),
website: (((_qs('#crmEdWeb') as HTMLInputElement | null)?.value) || '').trim(),
notes: (((_qs('#crmEdNotes') as HTMLInputElement | null)?.value) || '').trim(),
    });
    return;
  }
_saveDetailData(id || '', {
phone: data.phone || '',
email: data.email || '',
website: data.website || '',
notes: data.notes || '',
  });
}
export function crmSelectAll(): void {
_qsa('.crm-check').forEach(function (c: HTMLElement) {
    (c as HTMLInputElement).checked = true;
  });
}
export function crmDeleteSelected(): void {
  const ids: string[] = [];
_qsa('.crm-check:checked').forEach(function (c: HTMLElement) {
ids.push(c.getAttribute('data-id') || '');
  });
  
  const bizIds = ids.filter((x) => !x.startsWith('srv:')).map(String);
  const srvKeys = ids.filter((x) => x.startsWith('srv:')).map((x) => x.slice(4)).filter(Boolean);
  if (!bizIds.length && !srvKeys.length) {
    _toast('Elige filas primero', 'warn');
    return;
  }
  const want = bizIds.length + srvKeys.length;
  try {
    if (typeof confirm === 'function' && !confirm('¿Borrar ' + want + ' clientes de la Base de clientes? No se puede deshacer.')) return;
  } catch {  return; }
  let nBiz = 0;
  if (bizIds.length) {
    const r = _removeBizData(bizIds);
    if (r < 0) {
      _toast('No se pudo guardar el borrado de la cartera', 'err');
      return;
    }
    nBiz = r;
  }
  if (!srvKeys.length) {
    _toast('Borrados ' + nBiz + ' clientes');
    return;
  }
  void deleteTeamLeads(srvKeys).then(function (nSrv: number) {
    const tot = nBiz + nSrv;
    if (nSrv >= srvKeys.length) {
      _toast('Borrados ' + tot + ' clientes');
    } else if (!tot) {
      _toast('El servidor no permite borrar esas filas del equipo (RLS)', 'warn');
    } else {
      _toast('Borrados ' + tot + ' clientes; ' + (srvKeys.length - nSrv) + ' del equipo sin permiso', 'warn');
    }
  });
}
export function crmExportJSON(): void {
  const d = _exportJSONData();
downloadBlob(d.filename, [d.content], d.mime);
_toast('JSON exported');
}
export function crmExportCSV(): void {
  const d = _exportCSVData();
downloadBlob(d.filename, [d.content], d.mime);
_toast('CSV exported');
}
export function crmImportJSON(ev?: unknown): void {
  const t = ev as { target?: { files?: FileList | null; value?: unknown } | null } | null;
  const f = t && t.target && t.target.files && t.target.files[0];
  if (!f) return;
  const reader= new FileReader();
reader.onload = function () {
    try {
      const d = JSON.parse(reader.result as string);
      const arr = Array.isArray(d) ? d : d.clients || d.biz || [];
      if (!Array.isArray(arr) || !arr.length) {
_toast('No clients in file', 'warn');
        return;
      }
      const r = _importRowsData(arr);
_toast('Imported ' + r.added);
    } catch (e: unknown) {
_toast('Import error: ' + (e as { message?: unknown } | null | undefined)?.message, 'err');
    }
  };
reader.readAsText(f);
  if (t && t.target) (t.target as { value?: unknown }).value = '';
}

let _lastPropHtml = '';

export function setLastPropHtml(v: string): void {
_lastPropHtml = v;
}
export { _lastPropHtml };
export function _showPropBody(pb: Element | null, html: string): void {
  if (!pb) return;
_lastPropHtml = String(html);
renderRichHtml(pb, _lastPropHtml);
}
export function _showPropAiBody(pb: Element | null, body: string): void {
  if (!pb) return;
_showPropBody(pb, aiBodyHtml(String(body)));
}
