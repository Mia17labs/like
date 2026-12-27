import { toast } from '../../lib/dom';
import { resolveAct } from '../../lib/events';
import { consumeBackupGrant, requestBackupGrant } from '../../lib/backup-grant';
import { supabaseReady } from '../../lib/supabase';import { upgradeState, persistDebounced, persistKeys, setPersistLoaded } from '../../lib/persist';
import { beginSnapshotTransaction } from '../../lib/snapshot-transaction';
import { validateSnapshot } from '../../lib/snapshot-validation';
import { safeCatch } from '../../lib/utils';
import { setTallerSlice } from '../../store/slices/taller';
import { setChatSlice } from '../../store/slices/chat';
import { getAdmin, setAdminSlice } from '../../store/slices/admin';
import { setAgendaTabSlice } from '../../store/slices/agendaTab';
import { setAiKeysSlice } from '../../store/slices/aiKeys';
import { getApps, setAppsSlice, setChainSlice } from '../../store/slices/appstate';
import { getAuth, setAuthSlice } from '../../store/slices/auth';
import { getAuto, setAutoSlice, syncAutoFromS } from '../../store/slices/auto';
import { getAws, setAwsSlice } from '../../store/slices/aws';
import { setBizSlice } from '../../store/slices/biz';
import { setBotsSlice } from '../../store/slices/bots';
import { setCalSlice } from '../../store/slices/cal';
import { setCampaignsSlice } from '../../store/slices/campaigns';
import { setCampFilterSlice } from '../../store/slices/campFilter';
import { setCustomCitiesSlice } from '../../store/slices/commerce';
import { getConn, setConnSlice } from '../../store/slices/conn';
import { setGoalSlice } from '../../store/slices/goal';
import { setHubModeSlice } from '../../store/slices/hubMode';
import { setInboxSlice } from '../../store/slices/inbox';
import { setLeadsMoSlice } from '../../store/slices/leadsMo';
import { setMapCountrySlice } from '../../store/slices/mapCountry';
import { setMarketSlice } from '../../store/slices/market';
import { getSmm, setSmmSlice } from '../../store/slices/misc';
import { setMpickPrefsSlice } from '../../store/slices/mpickPrefs';
import { setOfferSlice } from '../../store/slices/offer';
import { setOutboxSlice } from '../../store/slices/outbox';
import { setPackSlice } from '../../store/slices/pack';
import { setPipeApprovalsSlice } from '../../store/slices/pipeApprovals';
import { getRadar, setRadarSlice } from '../../store/slices/radar';
import { setRoutingSlice } from '../../store/slices/routing';
import { setScannersSlice } from '../../store/slices/scanners';
import { setScoreSlice } from '../../store/slices/score';
import { setClfResultsSlice } from '../../store/slices/misc-keys';
import { getServ, setServSlice } from '../../store/slices/serv';
import { getSmspool, setSmspoolSlice } from '../../store/slices/smspool';
import { setGeminiQuotaSlice, setHubCacheSlice, setMistralQuotaSlice } from '../../store/slices/sysstate';
import { setTasksSlice } from '../../store/slices/tasks';
import { setTeamChatSlice } from '../../store/slices/teamChat';
import { getTerm, setTermSlice } from '../../store/slices/term';
import { setUiSlice } from '../../store/slices/ui';
import { setUserNotesSlice } from '../../store/slices/userNotes';
import { setUsersSlice } from '../../store/slices/users';
import { getVoice, setVoiceSlice } from '../../store/slices/voice';
import { getW, setWSlice } from '../../store/slices/w';
import { setWebGenModeSlice, setWebMultiSlice, setWebSkillSlice } from '../../store/slices/websGen';
import { setWeekSlice } from '../../store/slices/week';
import { setWorkModeSlice } from '../../store/slices/workMode';
import { recalc } from '../intel/domain';
import { redactConn, redactSmm, redactUsers } from '../io/redact';
import { ensureAdminCatalog, isAdmin } from '../sistema/auth-run';
import { ioSnap, logActivityVia } from './io-export';
export function importFullState() {
    try {
logActivityVia('Import backup', 'data');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    if ((ioSnap().ad.limits || {}).allowImport === false) {
toast('El admin ha desactivado la importación', 'warn');
        return;
    }
    const inp= document.createElement('input');
inp.type = 'file';
inp.accept = '.json,application/json';
inp.onchange = (e: Event) => {
        const t = e.target as HTMLInputElement | null;
        const file = t && t.files && t.files[0];
        if (!file)
            return;
        if (file.size > 32 * 1024 * 1024) { toast('Backup demasiado grande (máximo 32 MB)', 'err'); return; }
        const reader= new FileReader();
reader.onload = async (ev: ProgressEvent<FileReader>) => {
            let rollback: (() => void) | undefined;
            try {
                let d = JSON.parse(String(ev.target?.result ?? ''));
validateSnapshot(d);
d = upgradeState(d);
                if (!d || !Array.isArray(d.biz)) {
toast('Archivo inválido: falta cartera de negocios', 'err');
                    return;
                }

                let __hasSecrets = false;
                try {
__hasSecrets = (d.conn && JSON.stringify(redactConn(d.conn)) !== JSON.stringify(d.conn)) || (d.aws && !!(d.aws.accessKey || d.aws.secretKey)) || !!(d.aiKeys && Object.keys(d.aiKeys).some(function (k: string) { return String(d.aiKeys[k] || '').length > 0; })) || !!(d.admin && (d.admin.globalKeys && Object.keys(d.admin.globalKeys).some(function (k: string) { return String(d.admin.globalKeys[k] || '').length > 0; }) || (d.admin.userKeys && Object.keys(d.admin.userKeys).length))) || !!(d.smm && JSON.stringify(redactSmm(d.smm)) !== JSON.stringify(d.smm)) || !!(d.smspool && JSON.stringify(redactSmm(d.smspool)) !== JSON.stringify(d.smspool)) || !!(Array.isArray(d.users) && JSON.stringify(redactUsers(d.users)) !== JSON.stringify(d.users));
                }
                catch {
__hasSecrets = true;
                }
                
                let __importGrant: string | null = null;
                if (__hasSecrets) {
                    let __wantSecrets = false;
                    try {
__wantSecrets = confirm('Este backup incluye secretos (claves API, webhooks o contraseñas de equipo). ¿Importar también los secretos? (Cancelar importa el resto de datos sin secretos)');
                    }
                    catch {
__wantSecrets = false;
                    }
                    if (__wantSecrets && supabaseReady()) {
                        const __g = await requestBackupGrant('import');
                        if (!__g.ok) {
toast(__g.code === 'solo-admin'
? 'Solo un admin puede importar secretos · se importará sin secretos'
: __g.code === 'reauth'
? 'Por seguridad, cierra sesión y vuelve a entrar para importar secretos · se importará sin secretos'
: 'La base de datos denegó importar secretos · se importará sin secretos', 'err');
                        }
                        else __importGrant = __g.hash;
                    }
                    if (!__wantSecrets || (supabaseReady() && !__importGrant)) {
                    delete d.conn;
                    delete d.aws;
                    delete d.aiKeys;
                    if (d.admin)
d.admin = Object.assign({}, d.admin, { globalKeys: {}, userKeys: {} });
                    if (d.smm)
d.smm = redactSmm(d.smm);
                    if (d.smspool)
d.smspool = redactSmm(d.smspool);
                    if (Array.isArray(d.users))
d.users = redactUsers(d.users);
                    }
                    else if (__importGrant) void consumeBackupGrant(__importGrant, 'import');
                }

                try {
                    if (Array.isArray(d.users) && JSON.stringify(redactUsers(d.users)) !== JSON.stringify(d.users) && !(typeof isAdmin === 'function' && isAdmin())) {
d.users = redactUsers(d.users);
toast('Solo un admin puede importar contraseñas · equipo importado sin credenciales', 'warn');
                    }
                }
                catch (eAdm) {
                    if (typeof safeCatch === 'function')
safeCatch(eAdm, 'io');
                }

rollback = beginSnapshotTransaction();
                if (d.biz)
setBizSlice((Array.isArray(d.biz) ? d.biz : []).map(function (b: Record<string, number | string | null>) {
                        ['rating', 'reviews', 'lat', 'lng', 'prob'].forEach(function (k: string) {
                            if (b && b[k] != null && !(typeof b[k] === 'number' && isFinite(b[k]))) {
                                const raw = String(b[k]).trim();
                                const n = raw ? Number(raw.replace(',', '.')) : NaN;
b[k] = (typeof n === 'number' && isFinite(n)) ? n : null;
                            }
                        });
                        return b;
                    }));
                if (d.goal)
setGoalSlice(d.goal);
                if (d.pack)
setPackSlice(d.pack);
                if (d.outbox)
setOutboxSlice(d.outbox);
                if (d.inbox)
setInboxSlice(d.inbox);
                if (d.w)
setWSlice(Object.assign({}, getW(), d.w));
                if (d.leadsMo)
setLeadsMoSlice(d.leadsMo);
                if (d.market)
setMarketSlice("ALL");
                if (d.mapCountry)
setMapCountrySlice(d.mapCountry);
                if (d.routing)
setRoutingSlice(d.routing);
                if (d.auto) {
                    try {

syncAutoFromS();
                        const at0 = getAuto() || {};
                        if (at0 && at0.timer)
clearInterval(at0.timer);
                    }
                    catch (eT) {
                        if (typeof safeCatch === "function")
safeCatch(eT, "io");
                    }
setAutoSlice(Object.assign(getAuto(), d.auto, { timer: null, running: false }));
                }
                if (d.smm)
setSmmSlice(Object.assign(getSmm(), d.smm));
                if (d.conn)
setConnSlice(Object.assign(getConn(), d.conn));
                if (d.aws)
setAwsSlice(Object.assign({}, getAws(), d.aws));
                if (d.serv)
setServSlice(Object.assign({}, getServ(), d.serv, { running: false, stop: false, log: [] }));
                if (d.aiKeys)
setAiKeysSlice(d.aiKeys);
                if (d.voice)
setVoiceSlice(Object.assign({}, getVoice(), d.voice));
                if (Array.isArray(d.users) && d.users.length)
setUsersSlice(d.users);
                if (d.auth) {
setAuthSlice({ ...getAuth(), ...d.auth, loggedIn: false });
                }
                if (d.admin) {
setAdminSlice(Object.assign({}, getAdmin(), d.admin, { features: Object.assign({}, getAdmin().features, d.admin.features || {}), catalog: Object.assign({}, getAdmin().catalog, d.admin.catalog || {}), globalKeys: Object.assign({}, getAdmin().globalKeys, d.admin.globalKeys || {}), limits: Object.assign({}, getAdmin().limits, d.admin.limits || {}) }));
                }
                if (d.taller) setTallerSlice(d.taller);
                if (d.chat) setChatSlice(d.chat);
                if (d.term) {
setTermSlice(Object.assign({}, getTerm(), d.term, { msgs: d.term.msgs || (getTerm().msgs) || [], busy: false, abort: false, pendingFiles: [] }));
                }
                if (d.smspool)
setSmspoolSlice(Object.assign({}, getSmspool(), d.smspool));
                if (d.pipeApprovals)
setPipeApprovalsSlice(d.pipeApprovals);
                if (d.tasks)
setTasksSlice(d.tasks);
                if (d.webSkill)
setWebSkillSlice(d.webSkill);
                if (d.webMulti)
setWebMultiSlice(d.webMulti);
                if (d.webGenMode)
setWebGenModeSlice(d.webGenMode);
                if (d.apps)
setAppsSlice(Object.assign(getApps(), d.apps));
                if (d.campaigns)
setCampaignsSlice(d.campaigns);
                if (d.campFilter)
setCampFilterSlice(d.campFilter);
                if (d.bots)
setBotsSlice(d.bots);
                if (d.scanners)
setScannersSlice(Object.assign({}, d.scanners, { busy: false }));
                
                if (d.score && typeof d.score === 'object')
setScoreSlice(d.score as Record<string, unknown>);
                if (Array.isArray(d.clfResults))
setClfResultsSlice(d.clfResults);
                if (d.cal)
setCalSlice(d.cal);
                if (d.userNotes)
setUserNotesSlice(d.userNotes);
                if (d.teamChat)
setTeamChatSlice(d.teamChat);
                if (d.agendaTab)
setAgendaTabSlice(d.agendaTab);
                if (d.workMode)
setWorkModeSlice(d.workMode);
                if (d.week)
setWeekSlice(d.week);
                if (d.offer)
setOfferSlice(d.offer);
                if (d.geminiQuota)
setGeminiQuotaSlice(d.geminiQuota);
                if (d.ui)
setUiSlice(d.ui);
                if (d.chain)
setChainSlice(d.chain);
                if (d.hubMode)
setHubModeSlice(d.hubMode);
                if (d.mistralQuota)
setMistralQuotaSlice(d.mistralQuota);
                if (d.customCities)
setCustomCitiesSlice(d.customCities);
                if (d.hubCache)
setHubCacheSlice(d.hubCache);
                if (d.mpickPrefs)
setMpickPrefsSlice(d.mpickPrefs);
                if (d.radar)
setRadarSlice(Object.assign({}, getRadar(), d.radar));
                if (d.inbox)
setInboxSlice(d.inbox);
ensureAdminCatalog();
recalc();
rollback = undefined;
setPersistLoaded();
persistDebounced();
persistKeys();

                { const f = resolveAct('renderAll'); if (typeof f === 'function') f(); }
toast('Backup restaurado · ' + ioSnap().bz.length + ' negocios · ' + ioSnap().us.length + ' usuarios');
            }
            catch (err: unknown) {
rollback?.();
toast('No se pudo leer el JSON: ' + String((err as { message?: unknown } | null | undefined)?.message), 'err');
            }
        };
reader.onerror = () => toast('No se pudo leer el archivo', 'err');
reader.readAsText(file);
    };
inp.click();
}
