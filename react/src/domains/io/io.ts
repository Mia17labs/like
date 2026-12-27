import { canonicalBusinessKey } from '../intel/bizintel';
import { isoDayUTC } from '../sistema/dates';
import { importFullState } from './io-import';
export { importFullState };

import { buildCsvRows } from '../io/csv';

import { mkBizFromOSM, recalc, visible } from '../intel/domain';

import { setOvViewSlice as showOvResults } from '../../store/slices/misc';
import type { OvEl } from '../io/OvResults';

import { fetchOverpass } from '../captura/geoscan';
import { buildOverpassQuery } from '../captura/overpass';

import { cityGet } from '../captura/city-parts';

import { importDatosCore } from '../sistema/auto-run';

import { downloadVoiceNote, ioSnap, logActivityVia } from './io-export';
export { downloadVoiceNote, exportEnv, importEnv } from './io-export';

import { consumeBackupGrant, requestBackupGrant } from '../../lib/backup-grant';
import { supabaseReady } from '../../lib/supabase';

import { getChatArtData } from '../genera/term-run';

import { setOvImportSlice } from '../../store/slices/ovImport';

import { pushBizSlice } from '../../store/slices/biz';

export function exportCSV() {
    try {
logActivityVia('Export CSV cartera', 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    const list = visible();
    if (!list.length) {
toast('No hay negocios para exportar', 'warn');
        return;
    }
    const csv = buildCsvRows(list);
    downloadBlob('mialike_cartera.csv', [csv], 'text/csv;charset=utf-8;');
toast('CSV exportado · ' + list.length + ' negocios');
}
export function importOverpass() {
    const city = (($('#ovCity') as HTMLInputElement).value), radius = parseInt((($('#ovRadius') as HTMLSelectElement).value), 10);
    const c = cityGet(city);
    if (!city || !c || c[1] == null || c[2] == null || !Number.isFinite(+c[1]) || !Number.isFinite(+c[2])) {
toast('Ciudad sin coordenadas: geocodifica en Radar primero', 'warn');
        return;
    }
    const q = buildOverpassQuery(radius, c[1], c[2]);

setOvImportSlice({ query: q, busy: true });
showOvResults({ kind: 'querying' });
fetchOverpass(city, radius, (host: string) => { showOvResults({ kind: 'host', host: host }); }).then((els) => {
        let added = 0;
els.forEach((el: OvEl) => {
            const candidate = mkBizFromOSM(el, city);
            if ((ioSnap().bz || []).some((b) => canonicalBusinessKey(b) === canonicalBusinessKey(candidate)))
                return;

            const nb = candidate;
            if (!nb) return;
pushBizSlice(nb);
added++;
        });
recalc();
persistDebounced();

        { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
showOvResults({ kind: 'results', els: els });
        try {
logActivityVia('Import Overpass · ' + added + ' · ' + city, 'data');
        }
        catch (eLA) {
            if (typeof safeCatch === "function")
safeCatch(eLA, "io");
        }
toast('Overpass · ' + added + ' negocios nuevos de ' + city);
    }).catch((e?) => {
showOvResults({ kind: 'error', message: e.message });
toast('Overpass sin respuesta', 'err');
    }).finally(() => {

setOvImportSlice({ busy: false });
    });
}
export function copyWA() {
    const t = $('#waText') as HTMLTextAreaElement | null;
    if (!t || !t.value) {
toast('No hay mensaje para copiar', 'warn');
        return;
    }
    const done = () => toast('Mensaje copiado');
    copyText(t.value).then(done, done);
}
export function buildStatePayload(withSecrets?: boolean): Record<string, unknown> | null {
    if (typeof serializeState === 'function') {
        return serializeState({ withSecrets: !!withSecrets, forBackup: true });
    }

    const io = ioSnap();
    const payload = { schemaVersion: 9, version: 9, exportedAt: new Date().toISOString(), biz: io.bz, goal: io.gl, pack: io.pk, outbox: io.ob, inbox: io.ib || [], auth: io.au ? Object.assign({}, io.au, { loggedIn: false }) : io.au, secretsIncluded: !!withSecrets };
    return payload;
}
function downloadJson(payload: unknown, filename: string) {
    try {
logActivityVia('Descarga · ' + (typeof filename !== 'undefined' ? filename : 'json'), 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    const json = JSON.stringify(payload, null, 2);
    downloadBlob(filename, [json], 'application/json');
}
export async function exportFullState() {
    try {
logActivityVia('Export backup', 'data');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    if ((ioSnap().ad.limits || {}).allowExport === false) {
toast('El admin ha desactivado la exportación', 'warn');
        return;
    }
    try {
        let withSecrets = false;
        try {
withSecrets = confirm('¿Incluir API keys y secretos en el backup?\n\nCancelar = sin secretos (recomendado).\nAceptar = backup completo (solo uso privado).');
        }
        catch {
withSecrets = false;
        }
        
        let grant: string | null = null;
        if (withSecrets && supabaseReady()) {
            const g = await requestBackupGrant('export');
            if (!g.ok) {
toast(g.code === 'solo-admin'
? 'Solo un admin puede exportar secretos'
: g.code === 'reauth'
? 'Por seguridad, cierra sesión y vuelve a entrar, luego repite la exportación'
: 'La base de datos denegó la exportación con secretos', 'err');
                return;
            }
            grant = g.hash;
        }
        const name = withSecrets
? ('mialike-backup-' + isoDayUTC() + '.json')
: ('mialike-backup-NO-SECRETS-' + isoDayUTC() + '.json');
downloadJson(buildStatePayload(withSecrets), name);
        if (grant) void consumeBackupGrant(grant, 'export');
toast(withSecrets
? ('Backup completo · incluye API keys · ' + ioSnap().bz.length + ' negocios · guárdalo privado')
: ('Backup sin secretos · ' + ioSnap().bz.length + ' negocios'));
    }
    catch (e: unknown) {
toast('Error al exportar: ' + String((e as { message?: unknown } | null | undefined)?.message), 'err');
    }
}
export function exportStateNoSecrets() {
    if ((ioSnap().ad.limits || {}).allowExport === false) {
toast('El admin ha desactivado la exportación', 'warn');
        return;
    }
    try {
downloadJson(buildStatePayload(false), 'mialike-backup-NO-SECRETS-' + isoDayUTC() + '.json');
toast('Backup sin secretos · cartera/pipeline OK · keys vacías');
    }
    catch (e: unknown) {
toast('Error al exportar: ' + String((e as { message?: unknown } | null | undefined)?.message), 'err');
    }
}

export function copyChatArt(id?: string) {
    const code = getChatArtData(id ?? '') || null;
    if (!code) {
toast('Sin código', 'warn');
        return;
    }
    copyText(code).then(function () { toast('Código copiado'); }).catch(function () {
toast('No se pudo copiar', 'warn');
    });
}

export function onDataImportSource() {

    try {
        const gp = $('#gpCity') as HTMLInputElement | null;
        const ov = $('#ovCity') as HTMLInputElement | null;
        if (gp && ov && gp.value && !ov.value)
ov.value = gp.value;
    }
    catch (e) {
        if (typeof safeCatch === "function")
safeCatch(e, "io");
    }
}
export function runUnifiedImport() {
    const src = ((($('#dataImportSource') as HTMLSelectElement | null)?.value)) || 'auto';
    const gpCity = ($('#gpCity') as HTMLInputElement | null)?.value ?? '';
    const ovCity = ($('#ovCity') as HTMLInputElement | null)?.value ?? '';
    const city = gpCity || ovCity;
    if (!city) {
toast('Select a city', 'warn');
        return;
    }

    if (($('#gpCity') as HTMLInputElement | null))
        (($('#gpCity') as HTMLInputElement).value = city);
    if (($('#ovCity') as HTMLInputElement | null))
        (($('#ovCity') as HTMLInputElement).value = city);

    const r = (($('#gpRadius') as HTMLSelectElement | null)?.value) ?? '15000';
    if (($('#ovRadius') as HTMLSelectElement | null))
        ($('#ovRadius') as HTMLSelectElement).value = r;

    const _effPlacesKey = resolveAct('effectivePlacesKey') as (() => string) | null;
    const _placesReady = resolveAct('placesKeyReady') as (() => boolean) | null;
    
    const hasGoogle = !!((typeof _effPlacesKey === 'function' && _effPlacesKey()) || (typeof _placesReady === 'function' && _placesReady()));
    const useGoogle = src === 'google' || (src === 'auto' && hasGoogle);

    if (src === 'google' && !hasGoogle) {
toast('Conecta Google Places en Connections', 'warn');
        return;
    }

    const job = jobStart('Import · ' + city, { view: 'datos' });

setOvImportSlice({ busy: true });
    function done(msg?: string) {
setOvImportSlice({ busy: false });
        if (job)
jobDone(job, msg || 'OK');
    }
    function fail(msg?: string) {
setOvImportSlice({ busy: false });
        if (job)
jobFail(job, msg || 'Error');
    }
    try {
        if (useGoogle) {
            if (job)
jobProgress(job, 20, 'Google Places');
Promise.resolve(importDatosCore({ city, radius: parseInt(r, 10) || 15000 })).then(function () { done('Google Places'); }).catch(function (e?) { fail(String(e && e.message || e)); });
        }
        else if (typeof importOverpass === 'function') {
            if (job)
jobProgress(job, 20, 'OpenStreetMap');
Promise.resolve(importOverpass()).then(function () { done('OSM'); }).catch(function (e?) { fail(String(e && e.message || e)); });
        }
        else {
fail('Import no disponible');
        }
    }
    catch (e: unknown) {
fail(String(((e as { message?: unknown } | null | undefined)?.message) || e));
    }
}

import { registerAct, resolveAct } from '../../lib/events';

import { safeCatch } from '../../lib/utils';

import { $, toast, copyText, downloadBlob } from '../../lib/dom';

import { persistDebounced, serializeState } from '../../lib/persist';

import { jobDone, jobFail, jobProgress, jobStart } from '../../lib/jobs';
registerAct('runUnifiedImport', runUnifiedImport);
registerAct('onDataImportSource', onDataImportSource);

registerAct('copyChatArt', (a) => copyChatArt(a as string | undefined));
registerAct('downloadVoiceNote', downloadVoiceNote);

registerAct('exportStateNoSecrets', () => { exportStateNoSecrets(); });
