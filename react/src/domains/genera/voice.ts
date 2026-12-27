import { setAiConnStatus } from '../../store/slices/aiUi';

import { fetchWithTimeout } from '../../lib/utils';
import { provBlob as provBlobDirect, sbOn as sbOnDirect } from '../../lib/prov-fetch';

import { getVoice, setVoiceSlice, getVoiceMedia, setVoiceMedia } from '../../store/slices/voice';

import { getConn, syncConnFromS } from '../../store/slices/conn';
import type { Conn } from '../../store/slices/conn';
import { getAiKeys, syncAiKeysFromS } from '../../store/slices/aiKeys';
import type { AiKeys } from '../../store/slices/aiKeys';
export async function generateVoiceNote() {
    const text = ((($('#waText') as HTMLTextAreaElement | null)?.value) ?? '');
    if (!text.trim()) {
toast('Genera primero el mensaje de texto de la propuesta', 'warn');
        return;
    }
    const provider = ((($('#voiceProvider') as HTMLSelectElement | null)?.value) || getVoice().provider || 'eleven');
setVoiceSlice({ ...getVoice(), provider: provider });

setAiConnStatus('voice', 'Generando voz…', 'pill pill-media');
    try {
        let blob = null;
        if (provider === 'eleven') {
            let conn: Conn = {};
            try {
syncConnFromS();
conn = getConn() || {};
            } catch { /* noop */ }
            const key = (conn.elevenKey || '').trim();
            if (!sbOnDirect() && !key)
                throw new Error('Añade la API Key de ElevenLabs en Conexiones');
            const voiceId = ((($('#voiceId') as HTMLInputElement | null)?.value?.trim()) || getVoice().voiceId || '21m00Tcm4TlvDq8ikWAM');
setVoiceSlice({ ...getVoice(), voiceId: voiceId });
            
            if (sbOnDirect()) {
                try {
blob = await provBlobDirect({ provider: 'elevenlabs', method: 'POST', path: '/v1/text-to-speech/' + encodeURIComponent(voiceId), data: { text: text.slice(0, 2500), model_id: 'eleven_multilingual_v2', voice_settings: { stability: .45, similarity_boost: .75 } } }, 'audio/mpeg');
                } catch (eP) {
                    const code = String((eP instanceof Error ? eP.message : eP) || '');
                    if (code === 'sin-clave') throw new Error('ElevenLabs: fija la clave en Servidor (equipo)');
                    throw new Error('ElevenLabs: ' + code);
                }
            } else {
            const r = await fetchWithTimeout('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voiceId), {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'xi-api-key': key,
'Accept': 'audio/mpeg'
                },
body: JSON.stringify({
text: text.slice(0, 2500),
model_id: 'eleven_multilingual_v2',
voice_settings: {
stability: .45,
similarity_boost: .75
                    }
                })
            });
            if (!r.ok) {
                const e = await r.json().catch(() => ({}));
                throw new Error((e.detail && e.detail.message) || e.message || ('HTTP ' + r.status));
            }
blob = await r.blob();
            }
        }
        else if (provider === 'openai-tts') {
            let conn2: Conn = {}, keys2: AiKeys = {};
            try {
syncConnFromS();
conn2 = getConn() || {};
syncAiKeysFromS();
keys2 = getAiKeys() || {};
            } catch { /* noop */ }
            const key = (conn2.openaiTtsKey || keys2['openai'] || '').trim();
            if (!sbOnDirect() && !key)
                throw new Error('Añade la API Key de OpenAI (TTS) en Conexiones');
            const voice = ((($('#voiceOpenAi') as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null)?.value) || 'nova');
            
            if (sbOnDirect()) {
                try {
blob = await provBlobDirect({ provider: 'openai_tts', method: 'POST', path: '/v1/audio/speech', data: { model: 'gpt-4o-mini-tts', voice: voice, input: text.slice(0, 2500), response_format: 'mp3' } }, 'audio/mpeg');
                } catch (eP) {
                    const code = String((eP instanceof Error ? eP.message : eP) || '');
                    if (code === 'sin-clave') throw new Error('OpenAI TTS: fija la clave en Servidor (equipo)');
                    throw new Error('OpenAI TTS: ' + code);
                }
            } else {
            const r = await fetchWithTimeout('https://api.openai.com/v1/audio/speech', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
'Authorization': 'Bearer ' + key
                },
body: JSON.stringify({
model: 'gpt-4o-mini-tts',
voice: voice,
input: text.slice(0, 2500),
response_format: 'mp3'
                })
            });
            if (!r.ok) {
                const e = await r.json().catch(() => ({}));
                throw new Error((e.error && e.error.message) || ('HTTP ' + r.status));
            }
blob = await r.blob();
            }
        }
        else
            throw new Error('Proveedor de voz no soportado');
        if (getVoiceMedia().lastUrl)
URL.revokeObjectURL(getVoiceMedia().lastUrl);

setVoiceMedia({ lastBlob: blob, lastUrl: URL.createObjectURL(blob) });
        const audio = $('#voicePlayer') as HTMLAudioElement | null;
        if (audio) {
audio.src = getVoiceMedia().lastUrl;
audio.hidden = false;
        }
        const dl = $('#btnVoiceDownload') as HTMLButtonElement | null;
        if (dl)
dl.hidden = false;
setAiConnStatus('voice', 'Nota de voz lista', 'pill pill-alta');
toast('Nota de voz generada · lista para enviar por WhatsApp o Telegram');
    }
    catch (e: unknown) {
setAiConnStatus('voice', 'Error', 'pill pill-baja');
toast('Voz: ' + String(((e as { message?: unknown } | null | undefined)?.message)), 'err');
    }
}

export {};

import { registerAct } from '../../lib/events';

import { toast, $ } from '../../lib/dom';
registerAct('generateVoiceNote', generateVoiceNote);
