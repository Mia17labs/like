import { getCampaigns, addCampaignSlice, patchCampaignSlice, deleteCampaignSlice, syncCampaignsFromS, type CampaignItem } from '../../store/slices/campaigns';

import { getTerm, syncTermFromS, type ChatMsg } from '../../store/slices/term';
import { campTypeById, CAMP_TYPES, type CampType } from './camptypes';

import { toast as toastDirect } from '../../lib/dom';
import { persistDebounced as persistDebouncedDirect } from '../../lib/persist';
import { safeCatch as safeCatchDirect } from '../../lib/utils';
import { bizById as bizByIdDirect } from '../intel/domain';

import { callAIData as callAIDataDirect } from '../genera/ai-run';
function callAIDirect(modelId?: string, system?: string, messages?: { role: string; content: string }[], opts?: { temperature?: number; maxTokens?: number }): Promise<string> {
  return callAIDataDirect(modelId, system, messages as ChatMsg[] | undefined, opts);
}



function persistNow(): void {
  try {
persistDebouncedDirect();
  } catch {
    /* noop */
  }
}



export interface CampCreateForm {
typeId?: string;
bizId?: string;
budget?: string | number;
days?: string | number;
channel?: string;
notes?: string;
withAi?: boolean;
}
export function campCreateData(form?: CampCreateForm): { ok: boolean; entry?: CampaignItem } {
  const f = form || {};
  const t = campTypeById(f.typeId);
  if (!t) {
toastDirect('Tipo no válido', 'warn');
    return { ok: false };
  }
  const id = 'camp' + Date.now().toString(36);
  const entry: CampaignItem = {
id,
typeId: f.typeId,
title: t.name,
bizId: f.bizId || null,
budget: parseFloat(String(f.budget || '')) || 0,
days: parseInt(String(f.days || ''), 10) || 14,
channel: f.channel || 'google',
notes: String(f.notes || '').trim(),
status: 'borrador',
plan: '',
created: Date.now() };
syncCampaignsFromS();
addCampaignSlice(entry);
persistNow();

toastDirect('Campaña creada: ' + t.name);
  return { ok: true, entry };
}

export async function campGenerateAIData(campId?: string): Promise<{ ok: boolean; id?: string; error?: string }> {
syncCampaignsFromS();
  const list = getCampaigns() || [];
  let c: CampaignItem | null = list.find((x) => x && x.id === campId) || null;
  if (!c) {

    const r = campCreateData({ typeId: (CAMP_TYPES[0] || {}).id });
    if (!r.ok || !r.entry) return { ok: false };
c = r.entry as CampaignItem;
campId = c.id;
  }
  const t = campTypeById(c.typeId) || ({} as Partial<CampType>);
  let biz = null;
  try {
biz = c.bizId ? bizByIdDirect(c.bizId) : null;
  } catch (e) {
safeCatchDirect(e, 'campanas');
  }
  const prompt = (t.aiPrompt || 'Plan de campaña') +
'. Negocio: ' + (biz ? biz.name + ', ' + biz.city + ', ' + biz.sector + ', reseñas ' + (biz.reviews || 0) : 'agencia local genérica') +
'. Presupuesto: ' + c.budget + '€. Duración: ' + c.days + ' días. Canal: ' + c.channel +
'. Notas: ' + (c.notes || 'captar leads para packs one-shot') +
'. Devuelve: 1) Objetivo KPI 2) Audiencia 3) Mensaje/oferta 4) Estructura de anuncios o mensajes 5) Calendario día a día 6) Checklist de lanzamiento. Sé concreto y accionable en español.';
  let modelId = 'puter-auto';
  try {
syncTermFromS();
modelId = (getTerm() || {}).model || 'puter-auto';
  } catch {
modelId = 'puter-auto';
  }
  try {
    const reply = await callAIDirect(modelId, 'Eres un director de marketing local internacional. Responde en español, concreto y accionable.', [{ role: 'user', content: prompt }], { temperature: 0.6, maxTokens: 2048 });
    const plan = String(reply || '').trim();
    const st = c.status === 'borrador' ? 'planificada' : c.status;
patchCampaignSlice(campId ?? '', { plan, status: st });
persistNow();
toastDirect('Plan de campaña generado');
    return { ok: true, id: campId };
  } catch (e) {
    const msg = String(((e as { message?: unknown } | null | undefined)?.message) || e);
toastDirect('No se pudo generar el plan: ' + msg, 'err');
    return { ok: false, id: campId, error: msg };
  }
}

export function campSetStatusData(id?: string, st?: string): { ok: boolean } {
syncCampaignsFromS();
  const c = (getCampaigns() || []).find((x) => x && x.id === id);
  if (!c) return { ok: false };
patchCampaignSlice(id ?? '', { status: st });
persistNow();

  return { ok: true };
}

export function campDeleteData(id?: string): { ok: boolean } {
deleteCampaignSlice(id ?? '');
persistNow();

toastDirect('Campaña eliminada');
  return { ok: true };
}

export function campPlatformTarget(id: string): { url?: string; view?: string } {
syncCampaignsFromS();
  const c = (getCampaigns() || []).find((x) => x && x.id === id);
  const t = c ? campTypeById(c.typeId) : null;
  const map: Record<string, string> = {
'Google Ads': 'https://ads.google.com/',
Meta: 'https://business.facebook.com/',
TikTok: 'https://ads.tiktok.com/',
WhatsApp: 'https://web.whatsapp.com/',
Email: 'https://mail.google.com/',
SEO: 'https://search.google.com/search-console',
GBP: 'https://business.google.com/',
'Orgánico': 'https://www.canva.com/',
IA: '#view-term',
Multi: 'https://ads.google.com/',
'Offline+': 'https://www.google.com/maps' };
  const plat = (t && t.platform) || '';
  const url = map[plat] || 'https://ads.google.com/';
  if (url.indexOf('#') === 0) return { view: 'term' };
  return { url };
}
