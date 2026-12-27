import { buildWebGenContextBlockData, webGenResolveModelData, webGenWithTimeoutData, ensureWebSkillStateData, getActiveWebSkillsData } from './webs-protos';
import { isValidProtoHtmlData } from './webs-chat';
import { MAX_BRIEF, WEB_GEN_MAX_TOKENS, WEB_GEN_TIMEOUT_MS, WebBiz, WebDnaView, WebProtoView, aborted, aipList, callAiGuard, fillWebSkillSelectsDirect, persistNow, renderProtosDirect, renderWebsDirect, safe, toast, toggleWebBriefDirect, webGenHeartbeatDirect, webGenHideStopDirect, webGenSignal, webMultiLogBackupBtnDirect, webMultiLogDirect, webMultiNow, webMultiProgressDirect, webSkillNow } from './webs-base';

import { webGenLive } from './webs-live';
import { jobFail as jobFailDirect, jobStart as jobStartDirect } from '../../lib/jobs';
import { errText as errTextH } from '../../lib/utils';
import { getScore, syncScoreFromS } from '../../store/slices/score';
import { getWebMulti, getWebSkill, setWebGenModeSlice, setWebMultiSlice, setWebSkillSlice, syncWebMultiFromS } from '../../store/slices/websGen';
import type { WebSkill } from '../../store/slices/websGen';
import { logAppActivity as logActivityDirect } from '../sistema/admin-run';
import { genDnaFor as genDnaForDirect } from '../sistema/misc';
import { extractHtmlFromResponse } from './webparse';
export async function webMultiGenerateRunData(b?: WebBiz | null): Promise<{ ok: boolean; drafts?: number }> {
  if (!b) {
toast('Elige un negocio', 'warn');
    return { ok: false };
  }
  const mlog = webMultiLogDirect;
  const mprog = webMultiProgressDirect;
  const hb = webGenHeartbeatDirect;
  const backupBtn = webMultiLogBackupBtnDirect;
  if (!b.dna) {
genDnaForDirect(b);
  }
  const wm = webMultiNow();
  const maxN = Math.min(8, parseInt(String(wm.count ?? 8), 10) || 8);
  const models = ((wm.models || []) as string[]).slice(0, maxN).filter(Boolean);
  if (models.length < 2) {
toast('Selecciona de 2 a 8 modelos', 'warn');
    return { ok: false };
  }
  const dna = (b.dna || {}) as WebDnaView;
  const colors = (dna.colors || ['#0a84ff', '#64d2ff', '#101425']).join(', ');
  const bizCtx =
'Negocio: "' + (b.name || '') + '", sector: ' + (b.sector || 'local') + ', ciudad: ' + (b.city || dna.city || '') +
', rating: ' + (b.rating ?? 'N/D') + '★ (' + (b.reviews ?? 0) + ' reseñas)' + ', paleta HEX: ' + colors +
', claim: ' + (dna.tagline || '') + ', tono: ' + (dna.tone || '') + ', tel: ' + (dna.phone || b.phone || '') +
', dirección: ' + (dna.address || '') + (dna.briefFromScore ? ', brief Score: ' + dna.briefFromScore : '');
  const jobStart = jobStartDirect;
  const jobId = jobStart ? jobStart('Web PRO · ' + (b.name || ''), { view: 'webs' }) : null;
  if (mlog) mlog('ensemble · ' + models.length + ' models → 1 unified prototype · ' + (b.name || ''), 'info');
  try {
    const skN = getActiveWebSkillsData().length;
    const ws = webSkillNow();
    const hasBr = !!(ws && String(ws.brief || '').trim());
    const hasSc = !!(b.dna && b.dna.briefFromScore) || !!b.webBriefFromScore;
    let scLast = null;
    try {
syncScoreFromS();
scLast = (getScore() || {}).last || null;
    } catch (e) {
safe(e);
    }
    const hasScFull = hasSc || !!scLast;
    if (mlog) {
mlog('contexto → skills:' + skN + ' · brief:' + (hasBr ? 'sí' : 'no') + ' · score/rules:' + (hasScFull || b.deep ? 'sí' : 'no'), 'info');
      if (skN) mlog('skills: ' + getActiveWebSkillsData().map((s) => s.name).join(', '), 'info');
      if (hasBr)
mlog('brief.md: ' + String(ws.brief).replace(/\s+/g, ' ').slice(0, 160) + (String(ws.brief).length > 160 ? '…' : ''), 'info');
    }
  } catch (eCtx) {
safe(eCtx);
  }
  if (mlog) mlog('phase 1/2: parallel design drafts', 'info');
  const draftSys =
buildWebGenContextBlockData(b) +
'Eres diseñador web senior. Devuelve SOLO HTML5 completo autocontenido (<!DOCTYPE html>…</html>), CSS en <style>, mobile-first.\n' +
'Prohibido explicar, pedir disculpas o decir que no puedes generar HTML. Solo el documento.\n' +
'Incluye nav, hero+CTA, 3 servicios, prueba social, contacto.\nContexto: ' + bizCtx + '\nUsa la paleta HEX obligatoriamente.';
  const drafts = [];
  const total = models.length;
  for (let i = 0; i < total; i++) {
    if (aborted()) {
      if (mlog) mlog('aborted by user', 'warn');
      break;
    }
    const modelId = models[i];
    const mp = aipList().find((p) => p[0] === modelId) || [modelId, '', '', modelId];
    if (mprog) mprog(Math.round((i / (total + 1)) * 85));
    if (mlog) mlog('→ draft [' + (i + 1) + '/' + total + '] modelo=' + (mp[3] || modelId) + ' id=' + modelId + ' · enviando…', 'info');
    const stopHbM: () => void = (hb ? hb(mp[3] || modelId, mlog || undefined) : () => {}) as () => void;
    try {
      const angles = [
'Estilo editorial premium: serif, mucho whitespace, tipografía de revista, hero fotográfico abstracto CSS.',
'Estilo tech dark: glassmorphism, neón sutil, cards flotantes, gradientes profundos.',
'Estilo conversion-first: CTA enorme, prueba social arriba, formularios visibles, cero decoración inútil.',
'Estilo local cálido: colores tierra, fotos placeholder amables, mapa/contacto destacado, tono cercano.',
'Estilo minimal suizo: grid estricto, tipografía monoespaciada en detalles, alto contraste B/N + 1 acento.',
'Estilo bold startup: tipografía display grande, animaciones CSS simples, secciones alternas full-bleed.',
      ];
      const angle = angles[i % angles.length];
      let briefP = '';
      try {
        const ws = webSkillNow();
        const ub2 = ws && ws.brief ? String(ws.brief).trim() : '';
        if (ub2) briefP = 'OBEDECE EL BRIEF DEL USUARIO (prioridad máxima):\n' + ub2 + '\n\n';
      } catch (eB2) {
safe(eB2);
      }
      const user =
briefP + 'Genera una landing HTML5 completa y ÚNICA para este negocio. Ángulo visual #' + (i + 1) + '/' + total + ': ' + angle +
' NO copies layouts genéricos. Hero title debe incluir el nombre del negocio. Devuelve SOLO el documento HTML5 completo.';
      const resolvedM = webGenResolveModelData(modelId, mp);
      const useId = resolvedM.mid;

      const liveM = webGenLive(String(mp[3] || modelId), 'multi');
      const reply = await webGenWithTimeoutData(
callAiGuard(useId, draftSys, [{ role: 'user', content: user }], { maxTokens: WEB_GEN_MAX_TOKENS, temperature: 0.55, signal: webGenSignal(), onToken: liveM.onToken }),
WEB_GEN_TIMEOUT_MS,
String(mp[3] || modelId),
      );
      try {
liveM.done();
      } catch (eLive) {
safe(eLive);
      }
      try {
stopHbM();
      } catch (e0) {
safe(e0);
      }
      const rawLenM = String(reply || '').length;
      const rawPrevM= String(reply || '').replace(/\s+/g, ' ').slice(0, 280);
      if (mlog)
mlog('API ← ' + (mp[3] || modelId) + ' · ' + rawLenM + ' chars · ' + (rawPrevM || '(vacío)') + (rawLenM > 280 ? '…' : ''), rawLenM ? 'info' : 'warn');
      let html: string | null = reply;
      try {
html = extractHtmlFromResponse(reply);
      } catch {
html = reply;
      }
      if (!html || html.length < 120) {
        throw new Error('HTML no extraíble · ' + rawLenM + ' chars del modelo (ver log API ↑)');
      }
drafts.push({ model: mp[3] || modelId, modelId: useId, html });
      const snipM= String(html).replace(/\s+/g, ' ').slice(0, 80);
      if (mlog) mlog('✓ draft Web ' + drafts.length + ' · ' + (mp[3] || modelId) + ' · ' + Math.round(html.length / 1024) + ' KB · ' + snipM + '…', 'ok');
      try {
        const prevFinals = (b.webProtosPro || []).filter((p) => p && p.final);
b.webProtosPro = drafts
          .map((d, di): WebProtoView => ({ name: 'Web ' + (di + 1), html: d.html, model: d.model, at: Date.now(), draft: true }))
          .concat(prevFinals);
setWebGenModeSlice('pro');
        const rp = renderProtosDirect;
        if (rp) rp(b);
      } catch (ePrev) {
safe(ePrev);
      }
    } catch (e) {
      try {
stopHbM();
      } catch (e1) {
safe(e1);
      }

      const emC = errTextH(e);
      if (emC === 'aborted' || aborted() || /aborted/i.test(emC)) {
        if (mlog) mlog('aborted at draft [' + (i + 1) + '/' + total + '] · ' + (mp[3] || modelId), 'warn');
webGenHideStopDirect();
        try {
          const jf = jobFailDirect;
          if (jobId && jf) jf(jobId, 'detenido por el usuario');
        } catch (eJ) {
safe(eJ);
        }
toast('Generación detenida', 'warn');
        return { ok: false };
      }
      if (mlog) mlog('API ERROR · ' + (mp[3] || modelId) + ': ' + (errTextH(e)), 'err');
      try {
        if (backupBtn) backupBtn(i, modelId);
      } catch (eBtn) {
safe(eBtn);
      }
    }
  }
  if (aborted()) {
    if (mprog) mprog(100);
webGenHideStopDirect();
    try {
      const jf = jobFailDirect;
      if (jobId && jf) jf(jobId, 'detenido por el usuario');
    } catch (eJ) {
safe(eJ);
    }
toast('Generación detenida', 'warn');
    return { ok: false };
  }
  if (!drafts.length) {
    if (mlog) mlog('no drafts — abort unify', 'err');
    try {
      const jf = jobFailDirect;
      if (jobId && jf) jf(jobId, '0 drafts');
    } catch (eJ) {
safe(eJ);
    }
    try {
      if (backupBtn) backupBtn(0, models[0] || '');
    } catch (eB0) {
safe(eB0);
    }
webGenHideStopDirect();
toast('Ningún modelo devolvió HTML · usa Modelo de refuerzo', 'err');
    return { ok: false };
  }
  if (mlog) mlog('phase 2/2: unify ' + drafts.length + ' drafts → 1 final', 'info');
  if (mlog) mlog('preparando excerpts (' + drafts.length + ') para unificador…', 'info');
  if (mprog) mprog(88);
  const wm2 = webMultiNow();
  const synthId = (wm2.synth || '').trim() || models[0];
  const synthMp = aipList().find((p) => p[0] === synthId) || [synthId, '', '', synthId];
  if (mlog) mlog('synthesizer: ' + (synthMp[3] || synthId) + (wm2.synth ? ' (elegido)' : ' (fallback Model 1)'), 'info');
  const excerpts = drafts
    .map((d, idx) => {
      let h = d.html;
      if (h.length > 12000) h = h.slice(0, 12000) + '\n<!-- truncated -->';
      return '=== DRAFT ' + (idx + 1) + ' (' + d.model + ') ===\n' + h;
    })
    .join('\n\n');
  const unifySys =
buildWebGenContextBlockData(b) + 'Eres director de arte + front-end senior. Debes UNIFICAR varios borradores HTML en UN ÚNICO prototipo final excelente.\n' +
'Devuelve SOLO un HTML5 completo autocontenido. CSS en <style>. Mobile-first.\n' +
'Combina lo mejor de cada draft (layout, tipografía, CTA, secciones). Elimina inconsistencias.\n' +
'Paleta HEX obligatoria: ' + colors + '.\nContexto negocio: ' + bizCtx;
  const unifyUser = 'Unifica estos ' + drafts.length + ' drafts en una sola landing profesional para el cliente:\n\n' + excerpts;

  let stopHbU: () => void = () => {};
  try {
    if (aborted()) throw new Error('aborted');
stopHbU = (hb ? hb('unify ' + (synthMp[3] || synthId), mlog || undefined) : () => {}) as () => void;
    const synthResolved = webGenResolveModelData(synthId);
    const synthUse = synthResolved.mid;

      const liveU = webGenLive('unify', 'multi');
      const finalReply = await webGenWithTimeoutData(
callAiGuard(synthUse, unifySys, [{ role: 'user', content: unifyUser }], { maxTokens: WEB_GEN_MAX_TOKENS, temperature: 0.45, signal: webGenSignal(), onToken: liveU.onToken }),
WEB_GEN_TIMEOUT_MS,
'unify',
      );
      try {
liveU.done();
      } catch (eLiveU) {
safe(eLiveU);
      }
    try {
stopHbU();
    } catch (eU) {
safe(eU);
    }
    let finalHtml = finalReply;
    try {
finalHtml = extractHtmlFromResponse(finalReply) as string;
    } catch {
finalHtml = finalReply;
    }
    const longest = drafts.slice().sort((a, b2) => (b2.html.length || 0) - (a.html.length || 0))[0];
    if (!isValidProtoHtmlData(finalHtml) || (longest && finalHtml.length < longest.html.length * 0.45)) {
finalHtml = longest ? longest.html : finalHtml;
      if (mlog) mlog('unify inválido/corto → using longest draft as final (' + Math.round((finalHtml || '').length / 1024) + ' KB)', 'warn');
    } else {
      if (mlog) mlog('✓ unified prototype · ' + Math.round(finalHtml.length / 1024) + ' KB', 'ok');
    }

b.webProtosPro = drafts.map((d, i) => ({
name: 'Web ' + (i + 1),
html: d.html,
model: d.model || d.modelId || '',
at: Date.now(),
draft: true,
final: false,
    }));
b.webProtosPro.push({
name: 'Web final',
html: finalHtml,
model: drafts.map((d) => d.model).join(' + '),
at: Date.now(),
ensemble: true,
final: true,
drafts: drafts.length,
    });

    if (b.dna) {
b.dna.hasRealProtos = true;
b.dna.model = 'Multi-models ensemble';
b.dna.company = drafts.length + ' models unified';
    }
persistNow();
    if (mprog) mprog(100);
    if (mlog) mlog('done · 1 prototype ready', 'ok');
    try {
      const la = logActivityDirect;
      if (la) la('Web PRO generada · ' + (b.name || '') + ' · ensemble', 'webs');
    } catch (eLA) {
safe(eLA);
    }
webGenHideStopDirect();
renderWebsDirect();
toast('1 prototipo unificado desde ' + drafts.length + ' modelos');
    return { ok: true, drafts: drafts.length };
  } catch (e) {
    if (mlog) mlog('unify failed: ' + (errTextH(e)), 'err');
    try {
stopHbU();
    } catch (eU2) {
safe(eU2);
    }
    try {
      const jf = jobFailDirect;
      if (jobId && jf) jf(jobId, 'unify: ' + (errTextH(e)));
    } catch (eJ) {
safe(eJ);
    }
webGenHideStopDirect();

    if (aborted()) toast('Generación detenida', 'warn');
    else toast('Error al unificar: ' + (errTextH(e)), 'err');
    return { ok: false };
  }
}

export function webMultiModelsData(): string[] {
  const wm = webMultiNow();
  const maxN = Math.min(8, parseInt(String(wm.count ?? 8), 10) || 8);
  return ((wm.models || []).slice(0, maxN).filter(Boolean) as string[]);
}

export function setWebMultiCountData(n?: string | number): number {
  let v = parseInt(String(n), 10);
  if (!(v >= 2 && v <= 10)) v = 4;
  let cur = {};
  try {
syncWebMultiFromS();
cur = getWebMulti() || {};
  } catch (e) {
safe(e);
  }
  try {
setWebMultiSlice(Object.assign({}, cur, { count: v }));
  } catch (e) {
safe(e);
  }
persistNow();
  return v;
}

export function setWebSkillFromElData(value?: string): void {
  if (!value) return;
ensureWebSkillStateData();
  let cur: WebSkill = {};
  try {
cur = getWebSkill() || {};
  } catch (e) {
safe(e);
  }
  const ids = (cur.ids || []).slice();
  if (ids.indexOf(value) < 0) ids.push(value);
  try {
setWebSkillSlice({ ids, id: value });
  } catch (e) {
safe(e);
  }
persistNow();
  try {
    const f = fillWebSkillSelectsDirect;
    if (f) f();
  } catch (e) {
safe(e);
  }
}

export function toggleWebSkillIdData(id?: string, checked?: boolean): void {
  if (!id) return;
ensureWebSkillStateData();
  let cur: WebSkill = {};
  try {
cur = getWebSkill() || {};
  } catch (e) {
safe(e);
  }
  const ids = (cur.ids || []).slice();
  const i = ids.indexOf(id);
  if (checked) {
    if (i < 0) ids.push(id);
  } else {
    if (i >= 0) ids.splice(i, 1);
  }

  try {
setWebSkillSlice({ ids, id: ids[0] });
  } catch (e) {
safe(e);
  }
persistNow();
  try {
    const f = fillWebSkillSelectsDirect;
    if (f) f();
  } catch (e) {
safe(e);
  }
}

export function saveWebBriefData(text?: string): string {
ensureWebSkillStateData();
  let brief = String(text || '');
  if (brief.length > MAX_BRIEF) {
brief = brief.slice(0, MAX_BRIEF);
toast('Brief limitado a 200 KB', 'warn');
  }
  try {
setWebSkillSlice({ brief });
  } catch (e) {
safe(e);
  }
persistNow();
  try {
    const f = fillWebSkillSelectsDirect;
    if (f) f();
  } catch (e) {
safe(e);
  }
toast(brief.trim() ? 'Brief.md guardado · se enviará a los modelos' : 'Brief vacío');
  try {
    const t = toggleWebBriefDirect;
    if (t) t('close');
  } catch (e) {
safe(e);
  }
  return brief;
}

export function clearWebBriefData(): void {
ensureWebSkillStateData();
  try {
setWebSkillSlice({ brief: '' });
  } catch (e) {
safe(e);
  }
persistNow();
  try {
    const f = fillWebSkillSelectsDirect;
    if (f) f();
  } catch (e) {
safe(e);
  }
toast('Brief limpiado');
}

export function loadWebBriefFileData(chunks?: string[], fileCount?: number, taValue?: string, hasTa?: boolean): string {
ensureWebSkillStateData();
  const joined = (chunks || []).join('\n\n');
  let cur = '';
  try {
cur = webSkillNow().brief || '';
  } catch (e) {
safe(e);
  }
  let out = joined;
  if (cur.length + joined.length > MAX_BRIEF) {
out = joined.slice(0, Math.max(0, MAX_BRIEF - cur.length));
toast('Brief limitado a 200 KB (los specs enormes rompen la cuota y borran prototipos)', 'warn');
  }
  let finalBrief: string;
  if (hasTa) {
    const base = String(taValue || '').replace(/\s+$/, '');
finalBrief = (base ? base + '\n\n' : '') + out;
  } else {
    let prev = '';
    try {
prev = webSkillNow().brief || '';
    } catch (e) {
safe(e);
    }
finalBrief = (prev ? prev + '\n\n' : '') + out;
  }
  try {
setWebSkillSlice({ brief: finalBrief });
  } catch (e) {
safe(e);
  }
persistNow();
toast('Brief · ' + (fileCount || 0) + ' archivo(s) · ' + finalBrief.length + ' chars → biblia del modelo');
  return finalBrief;
}

export function setWebRepoUrlData(value?: string): string {
ensureWebSkillStateData();
  const url = value ? String(value).trim() : '';
  try {
setWebSkillSlice({ repoUrl: url });
  } catch (e) {
safe(e);
  }
persistNow();
  return url;
}
