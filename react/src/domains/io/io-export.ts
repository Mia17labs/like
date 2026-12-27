import { companiesOfData as companiesOf } from '../genera/models-run';
import { getAiKeys, syncAiKeysFromS, setAiKeySlice } from '../../store/slices/aiKeys';
import type { AiKeys } from '../../store/slices/aiKeys';
import { getOutbox, syncOutboxFromS } from '../../store/slices/outbox';
import type { QueueMsg } from '../../store/slices/outbox';
import { getInbox, syncInboxFromS } from '../../store/slices/inbox';
import { getConn, syncConnFromS, setConnSlice } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import { getAdmin, syncAdminFromS } from '../../store/slices/admin';
import type { AdminState } from '../../store/slices/admin';
import { getPack, syncPackFromS } from '../../store/slices/pack';
import type { Pack } from '../../store/slices/pack';
import { getBiz, syncBizFromS } from '../../store/slices/biz';
import type { BizItem } from '../../store/slices/biz';
import { getAuto, syncAutoFromS } from '../../store/slices/auto';
import { getAws, syncAwsFromS, setAwsSlice } from '../../store/slices/aws';
import type { AwsState } from '../../store/slices/aws';
import { getUsers, syncUsersFromS } from '../../store/slices/users';
import type { UserItem } from '../../store/slices/users';
import { getAuth, syncAuthFromS } from '../../store/slices/auth';
import { getGoal, syncGoalFromS } from '../../store/slices/goal';
import { getVoiceMedia } from '../../store/slices/voice';
import { safeCatch } from '../../lib/utils';

import { logActivity as logActivityDue } from '../sistema/adminview';
import { resolveAct } from '../../lib/events';
import { toast, downloadBlob } from '../../lib/dom';
import { persistDebounced, persistKeys } from '../../lib/persist';

export function ioSnap() {
    let bz: BizItem[] = [], gl = {}, pk: Pack = [], ob: QueueMsg[] = [], ib: QueueMsg[] = [];
    let au = {}, ad: AdminState = {}, us: UserItem[] = [], at = {};
    let k: AiKeys = {}, c: Conn = {}, aw = {} as AwsState;
    try { syncBizFromS(); bz = getBiz() || []; } catch { /* noop */ }
    try { syncGoalFromS(); gl = getGoal() || {}; } catch { /* noop */ }
    try { syncPackFromS(); pk = getPack() || []; } catch { /* noop */ }
    try { syncOutboxFromS(); ob = getOutbox() || []; } catch { /* noop */ }
    try { syncInboxFromS(); ib = getInbox() || []; } catch { /* noop */ }
    try { syncAuthFromS(); au = getAuth() || {}; } catch { /* noop */ }
    try { syncAdminFromS(); ad = getAdmin() || {}; } catch { /* noop */ }
    try { syncUsersFromS(); us = getUsers() || []; } catch { /* noop */ }
    try { syncAutoFromS(); at = getAuto() || {}; } catch { /* noop */ }
    try { syncAiKeysFromS(); k = getAiKeys() || {}; } catch { /* noop */ }
    try { syncConnFromS(); c = getConn() || {}; } catch { /* noop */ }
    try { syncAwsFromS(); aw = getAws() || {}; } catch { /* noop */ }
    return { bz, gl, pk, ob, ib, au, ad, us, at, k, c, aw };
}

export function logActivityVia(msg?: unknown, cat?: string): void {
  try {
    (logActivityDue as (m?: unknown, c?: string) => void)(msg, cat);
  } catch { /* noop */ }
}

export function downloadVoiceNote() {
    try {
logActivityVia('Descarga nota de voz', 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    if (!getVoiceMedia().lastBlob) {
toast('Genera primero la nota de voz', 'warn');
        return;
    }
    const a= document.createElement('a');
a.href = getVoiceMedia().lastUrl;
a.download = 'mialike-voz-' + Date.now() + '.mp3';
document.body.appendChild(a);
a.click();
a.remove();
toast('MP3 descargado · adjúntalo en WhatsApp o Telegram');
}
export function exportEnv() {
    try {
logActivityVia('Export .env', 'download');
    }
    catch (eLA) {
        if (typeof safeCatch === "function")
safeCatch(eLA, "io");
    }
    let withSecrets = false;
    try {
withSecrets = confirm('¿Incluir API keys y secretos en el .env?\n\nCancelar = plantilla sin secretos (recomendado para compartir).\nAceptar = .env completo (solo uso privado).');
    }
    catch {
withSecrets = false;
    }
    function val(v: string) { return withSecrets ? (v || '') : ''; }

    const io = ioSnap();
    const lines = ['# MiaLikeOS – Claves API', '# Generado: ' + new Date().toISOString(), withSecrets ? '# AVISO: Contiene secretos — no subir a repos' : '# Plantilla sin secretos', ''];
lines.push('# Motor principal');
lines.push('QWEN_API_KEY=' + val(io.k['qwen'] || io.c.qwen || ''));
lines.push('');
lines.push('# Google Places (Radar)');
lines.push('GOOGLE_PLACES_API_KEY=' + val(io.c.google || ''));
lines.push('');
lines.push('# AWS Bedrock');
lines.push('AWS_ACCESS_KEY_ID=' + val(io.aw && io.aw.accessKey));
lines.push('AWS_SECRET_ACCESS_KEY=' + val(io.aw && io.aw.secretKey));
lines.push('AWS_SESSION_TOKEN=' + val(io.aw && io.aw.sessionToken));
lines.push('AWS_REGION=' + (io.aw && io.aw.region ? io.aw.region : 'eu-south-2'));
lines.push('');
lines.push('# Proveedores IA opcionales');
companiesOf().filter((c) => c.keyId !== 'qwen' && c.keyId !== 'bedrock').forEach((c) => {
lines.push(c.company.toUpperCase().replace(/[^A-Z0-9]/g, '_') + '_API_KEY=' + val(io.k[c.keyId] || ''));
    });
lines.push('');
lines.push('# Webhooks (URL = secreto: solo con secretos explícitos)');
lines.push('EMAIL_WEBHOOK_URL=' + val(io.c.emailUrl || ''));
lines.push('WA_WEBHOOK_URL=' + val(io.c.waUrl || ''));
lines.push('EMAILJS_PUBLIC_KEY=' + val(io.c.emailJsKey || ''));
lines.push('EMAILJS_SERVICE_ID=' + (io.c.emailJsService || ''));
lines.push('EMAILJS_TEMPLATE_ID=' + (io.c.emailJsTemplate || ''));
lines.push('');
lines.push('# Telegram Bot');
lines.push('TELEGRAM_BOT_TOKEN=' + val(io.c.tgBotToken || ''));
lines.push('TELEGRAM_DEFAULT_CHAT=' + (io.c.tgDefaultChat || ''));
lines.push('');
lines.push('# Voz (TTS)');
lines.push('ELEVENLABS_API_KEY=' + val(io.c.elevenKey || ''));
lines.push('OPENAI_TTS_API_KEY=' + val(io.c.openaiTtsKey || ''));
    downloadBlob(withSecrets ? '.env' : '.env.example', [lines.join('\n')], 'text/plain');
toast(withSecrets ? '.env con secretos · privado' : '.env.example sin secretos');
}
export function importEnv() {
    const inp= document.createElement('input');
inp.type = 'file';
inp.accept = '.env,text/plain';
inp.onchange = (e: Event) => {
        const t = e.target as HTMLInputElement | null;
        const file = t && t.files && t.files[0];
        if (!file)
            return;
        const reader= new FileReader();
reader.onload = (ev: ProgressEvent<FileReader>) => {
            const text = ev.target?.result;
            let imported = 0;
String(text || '').split(/\r?\n/).forEach(function (line: string) {
line = line.trim();
                if (!line || line.charAt(0) === '#')
                    return;
                const eq = line.indexOf('=');
                if (eq < 0)
                    return;
                const k = line.slice(0, eq).trim();
                let val = line.slice(eq + 1).trim();
                if ((val.charAt(0) === '"' && val.charAt(val.length - 1) === '"') || (val.charAt(0) === "'" && val.charAt(val.length - 1) === "'"))
val = val.slice(1, -1);
                if (!k)
                    return;
syncAiKeysFromS();
syncConnFromS();
syncAwsFromS();

                if (getConn().puterEnabled == null)
setConnSlice({ puterEnabled: false });
                if (k === 'QWEN_API_KEY') {
setAiKeySlice('qwen', val);
setConnSlice({ qwen: val });
imported++;
                }
                else if (k === 'GOOGLE_PLACES_API_KEY') {

setConnSlice({ google: val });
imported++;
                }
                else if (k === 'AWS_ACCESS_KEY_ID') {
setAwsSlice({ accessKey: val });
imported++;
                }
                else if (k === 'AWS_SECRET_ACCESS_KEY') {
setAwsSlice({ secretKey: val });
imported++;
                }
                else if (k === 'AWS_SESSION_TOKEN') {
setAwsSlice({ sessionToken: val });
imported++;
                }
                else if (k === 'AWS_REGION') {
setAwsSlice({ region: val || 'eu-south-2' });
imported++;
                }
                else if (k === 'ANTHROPIC_API_KEY') {
setAiKeySlice('anthropic', val);
imported++;
                }
                else if (k === 'OPENAI_API_KEY') {
setAiKeySlice('openai', val);
imported++;
                }
                else if (k === 'DEEPSEEK_API_KEY') {
setAiKeySlice('deepseek', val);
imported++;
                }
                else if (k === 'MISTRAL_API_KEY') {
setAiKeySlice('mistral', val);
setConnSlice({ mistral: val });
imported++;
                }
                else if (k === 'XAI_API_KEY') {
setAiKeySlice('xai', val);
imported++;
                }
                else if (k === 'META_API_KEY') {
setAiKeySlice('meta', val);
imported++;
                }
                else if (k === 'COHERE_API_KEY') {
setAiKeySlice('cohere', val);
imported++;
                }
                else if (k === 'PERPLEXITY_API_KEY') {
setAiKeySlice('perplexity', val);
imported++;
                }
                else if (k === 'TOGETHER_API_KEY') {
setAiKeySlice('together', val);
imported++;
                }
                else if (k === 'OPENROUTER_API_KEY') {
setAiKeySlice('openrouter', val);
setConnSlice({ openrouter: val });
imported++;
                }

                else if (k === 'GEMINI_API_KEY' || k === 'GOOGLE_API_KEY' || k === 'GOOGLE_AI_API_KEY') {
setAiKeySlice('google', val);
setConnSlice({ gemini: val });
imported++;
                }
                else if (k === 'EMAIL_WEBMiaLike_URL' || k === 'EMAIL_WEBHOOK_URL') {
setConnSlice({ emailUrl: val });
imported++;
                }
                else if (k === 'WA_WEBMiaLike_URL' || k === 'WA_WEBHOOK_URL') {
setConnSlice({ waUrl: val });
imported++;
                }
                else if (k === 'EMAILJS_PUBLIC_KEY') {
setConnSlice({ emailJsKey: val });
imported++;
                }
                else if (k === 'EMAILJS_SERVICE_ID') {
setConnSlice({ emailJsService: val });
imported++;
                }
                else if (k === 'EMAILJS_TEMPLATE_ID') {
setConnSlice({ emailJsTemplate: val });
imported++;
                }
                else if (k === 'TELEGRAM_BOT_TOKEN') {
setConnSlice({ tgBotToken: val });
imported++;
                }
                else if (k === 'TELEGRAM_DEFAULT_CHAT') {
setConnSlice({ tgDefaultChat: val });
imported++;
                }
                else if (k === 'ELEVENLABS_API_KEY') {
setConnSlice({ elevenKey: val });
imported++;
                }
                else if (k === 'OPENAI_TTS_API_KEY') {
setConnSlice({ openaiTtsKey: val });
imported++;
                }
            });
            if (typeof persistKeys === 'function')
persistKeys();
            if (typeof persistDebounced === 'function')
persistDebounced();

            { const f = resolveAct('renderConnectView'); if (typeof f === 'function') f(); }
toast(imported + ' claves importadas desde .env');
        };
reader.readAsText(file);
    };
inp.click();
}
