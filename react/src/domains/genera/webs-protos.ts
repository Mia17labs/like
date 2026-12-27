import { BizDeepView, BrandDossierView, ProtosCardsState, WEB_GEN_MAX_TOKENS, WEB_GEN_TIMEOUT_MS, WebBiz, WebDnaView, WebProtoView, aborted, aipList, callAiGuard, escH, fetchRepoContextDirect, genModeNow, renderProtosDirect, safe, webGenHeartbeatDirect, webGenHideStopDirect, webGenLogDirect, webGenNewRun, webGenSetProgressDirect, webGenShowDirect, webGenShowStopDirect, webGenSignal, webSkillNow } from './webs-base';
import { WebSkillItem } from './webs-base';

import { webGenLive } from './webs-live';

import { firstReadyModelIdData } from './ai-base';
import { jobDone as jobDoneDirect, jobStart as jobStartDirect } from '../../lib/jobs';
import { errText as errTextH } from '../../lib/utils';
import { getScore, syncScoreFromS } from '../../store/slices/score';
import { getWebSkill, setWebGenAbortSlice, setWebGenModeSlice, setWebSkillSlice, syncWebSkillFromS } from '../../store/slices/websGen';
import type { WebSkill } from '../../store/slices/websGen';
import type { AipRow } from '../../store/types';
import { logAppActivity as logActivityDirect } from '../sistema/admin-run';
import { WEB_SKILL, WEB_SKILLS } from '../sistema/brands';
import { genDnaFor as genDnaForDirect } from '../sistema/misc';
import { extractHtmlFromResponse } from './webparse';
export function webGenResolveModelData(modelId?: string, mp?: AipRow | null) {
  const mid0= String(modelId || '').trim();

  const mid = firstReadyModelIdData(!mid0 || mid0 === 'auto' ? 'puter-auto' : mid0);
  const AIP = aipList();
  let row = mp || AIP.find((p) => p[0] === mid) || null;
  if (!row && AIP.length) {
row = AIP.find((p) => p[0] === mid || (p[3] && String(p[3]).indexOf(mid) >= 0)) || null;
  }
  return {
mid,
mp: row || [mid, (row && row[1]) || 'puter', (row && row[2]) || 'Puter', (row && row[3]) || mid],
swapped: false,
from: mid,
  };
}

export function webGenWithTimeoutData(promise?: Promise<string>, ms?: number, label?: string): Promise<string> {
  const msV = ms == null ? WEB_GEN_TIMEOUT_MS : ms;
  let iv: ReturnType<typeof setInterval> | null = null;
  const stopPoll = () => {
    if (iv) {
clearInterval(iv);
iv = null;
    }
  };
  const abortP = new Promise<never>((_, reject) => {
iv = setInterval(() => {
      if (aborted()) {
stopPoll();
reject(new Error('aborted'));
      }
    }, 250);

    try {
promise!.then(() => stopPoll(), () => stopPoll());
    } catch {
stopPoll();
    }
  });
  if (!msV || msV <= 0) {
    return Promise.race([promise as Promise<string>, abortP]);
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutP = new Promise<never>((_, reject) => {
timer = setTimeout(() => {
reject(new Error('timeout ' + Math.round(msV / 1000) + 's' + (label ? ' · ' + label : '')));
    }, msV);
  });
  return Promise.race([promise as Promise<string>, timeoutP, abortP]).then(
    (v) => {
clearTimeout(timer);
stopPoll();
      return v;
    },
    (err?) => {
clearTimeout(timer);
stopPoll();
      throw err;
    },
  );
}

export function webSkillName(): string {
  try {
    const w = WEB_SKILL;
    return (w && w.name) || '';
  } catch {
    return '';
  }
}

function skillsList(): WebSkillItem[] {
  try {
    const w = WEB_SKILLS;
    if (w && w.length) return w as WebSkillItem[];
  } catch (e) {
safe(e);
  }
  return [{ id: 'frontend-design', name: 'Frontend Design', prompt: 'Senior frontend. Semantic HTML + CSS.' }];
}

export function getWebSkillsListData(): WebSkillItem[] {
  return skillsList();
}

export function ensureWebSkillStateData() {
  let cur: WebSkill = {};
  try {
syncWebSkillFromS();
  } catch (e) {
safe(e);
  }
  try {
cur = getWebSkill() || {};
  } catch (e) {
safe(e);
  }

  try {
setWebSkillSlice({
ids: Array.isArray(cur.ids) ? cur.ids : [],
brief: typeof cur.brief === 'string' ? cur.brief : cur.brief || '',
repoUrl: typeof cur.repoUrl === 'string' ? cur.repoUrl : cur.repoUrl || '',
    });
  } catch (e) {
safe(e);
  }
  try {
    return getWebSkill();
  } catch (e) {
safe(e);
    return cur;
  }
}

export function getActiveWebSkillsData(): WebSkillItem[] {
  const st = ensureWebSkillStateData() || {};
  const list = getWebSkillsListData();
  const set: Record<string, number> = {};
  (st.ids || []).forEach((id: string) => {
set[id] = 1;
  });

  return list.filter((s) => set[s.id as string]);
}

export function buildWebGenContextBlockData(b?: WebBiz | null): string {
ensureWebSkillStateData();
  const ws = webSkillNow();
  const parts = [];

  const userBrief = ws && ws.brief ? String(ws.brief).trim() : '';
  if (userBrief) {
parts.push('# BRIEF.md — PRIORIDAD MÁXIMA (OBLIGATORIO)');
parts.push('Este brief es la biblia del trabajo. Cumple CADA instrucción al pie de la letra.');
parts.push('Si el brief dice blanco y negro, NO uses color. Si pide un tono, NO inventes otro.');
parts.push('Ninguna skill ni regla de negocio puede contradecir el brief; el brief gana.');
parts.push('');
parts.push(userBrief);
parts.push('');
parts.push('— Fin BRIEF.md —');
parts.push('');
  }

  const skills = getActiveWebSkillsData();
  if (skills.length) {
parts.push('# SKILLS.md');
parts.push('Aplica estas skills como reglas de diseño y código (siempre subordinadas al BRIEF).');
skills.forEach((sk, i) => {
parts.push('');
parts.push('## ' + (i + 1) + '. ' + sk.name + ' (`' + sk.id + '`)');
parts.push(sk.prompt || '');
    });
    if (ws && ws.repoUrl) {
parts.push('');
parts.push('## Repo / design system');
parts.push('Referencia visual/plantilla. Inspírate en su estructura y tokens, no inventes otro lenguaje visual.');
parts.push('URL: ' + ws.repoUrl);
      const rc = ws.repoCtx;
      if (rc && rc.files && Object.keys(rc.files).length) {
Object.keys(rc.files)
          .slice(0, 4)
          .forEach((fname: string) => {
parts.push('');
parts.push('### Archivo: ' + fname + ' (extracto)');
parts.push(String((rc.files || {})[fname]).slice(0, 1500));
          });
      }
    }
parts.push('');
parts.push('— Fin SKILLS.md —');
parts.push('');
  }

  if (b) {
    const dna = (b.dna || {}) as WebDnaView;
    const deep = (b.deep || null) as BizDeepView | null;
    const bizLines = [];
bizLines.push('# BUSINESS_RULES.md');
bizLines.push('Datos del negocio real. Fiel al negocio; no genérico. Subordinado al BRIEF si hay conflicto.');
bizLines.push('');
bizLines.push('## Identidad');
bizLines.push('- Nombre: ' + (b.name || '—'));
bizLines.push('- Sector: ' + (b.sector || '—'));
bizLines.push('- Ciudad: ' + (b.city || dna.city || '—'));
bizLines.push('- País: ' + (b.country || '—'));
    if (b.rating != null) bizLines.push('- Rating: ' + b.rating + '★ (' + (b.reviews || 0) + ' reseñas)');
    if (b.phone) bizLines.push('- Teléfono: ' + b.phone);
    if (b.web) bizLines.push('- Web actual: ' + b.web);
    if (dna.tagline) bizLines.push('- Claim / tagline: ' + dna.tagline);
    if (dna.tone) bizLines.push('- Tono: ' + dna.tone);
    if (dna.font) bizLines.push('- Tipografía sugerida: ' + dna.font);
    if (dna.colors && dna.colors.length) {
      if (userBrief && /blanco\s*y\s*negro|black\s*and\s*white|b\/w|monocrom/i.test(userBrief)) {
bizLines.push('- Paleta: IGNORAR colores de marca — el BRIEF exige monocromo/B&N');
      } else {
bizLines.push('- Paleta HEX: ' + dna.colors.join(', '));
      }
    }
    let scoreBrief = ((dna.briefFromScore || b.webBriefFromScore) || '').trim();
    if (!scoreBrief) {
      try {
syncScoreFromS();
        const last = (getScore() || {}).last;
        if (last) {
scoreBrief =
'AI consensus estimate (heuristic, not measured): ' +
            (last.consensus != null ? last.consensus : '—') +
'/100';
        }
      } catch (eSc) {
safe(eSc);
      }
    }
    if (scoreBrief) {
bizLines.push('');
bizLines.push('## Score / análisis multi-model');
bizLines.push(scoreBrief);
    }
    if (b.score != null) bizLines.push('- Score portfolio: ' + b.score + '/100');
    if (b.deep && b.deep.brandDossier) {
      const bd = b.deep.brandDossier as BrandDossierView;
bizLines.push('');
bizLines.push('## Brand dossier (usar con exactitud)');
      if (bd.logoUrl) bizLines.push('- Logo/favicon ref: ' + bd.logoUrl);
      if (bd.logoHint) bizLines.push('- Logo hint: ' + bd.logoHint);
      if (bd.nap) bizLines.push('- NAP: ' + bd.nap);
      if (bd.website) bizLines.push('- Website: ' + bd.website);
      if (bd.hours) bizLines.push('- Horario: ' + bd.hours);
      if (bd.visualNotes && bd.visualNotes.length)
bizLines.push('- Notas visuales: ' + bd.visualNotes.join('; '));
    }
    if (b.dna && b.dna.logoUrl) bizLines.push('- DNA logoUrl: ' + b.dna.logoUrl);
    if (deep) {
bizLines.push('');
bizLines.push('## Análisis 360');
      if (deep.score != null) bizLines.push('- Score 360: ' + deep.score + '/100');
      if (deep.channels && deep.channels.length) {
bizLines.push(
'- Canales: ' +
deep.channels
              .map((c) => (c.label || c.id || '') + ' ' + (c.score != null ? c.score + '/100' : ''))
              .join(' · '),
        );
      }
      if (deep.services && deep.services.length) {
bizLines.push(
'- Servicios recomendados: ' +
deep.services
              .map((s) => s.name || s)
              .join(', '),
        );
      }
    }
    const signals = b.signals as unknown as string[] | undefined;
    if (signals && signals.length) {
bizLines.push('- Señales: ' + (Array.isArray(signals) ? signals.join(', ') : String(signals)));
    }
bizLines.push('');
bizLines.push('Usa estos datos en hero, servicios, prueba social y contacto.');
parts.push(bizLines.join('\n'));
parts.push('');
  }
  return parts.length ? parts.join('\n') + '\n' : '';
}

export function webSkillPromptBlockData(b?: WebBiz | null): string {
  return buildWebGenContextBlockData(b || null);
}

export async function generateRealWebProtosRunData(b?: WebBiz | null, modelId?: string, mp?: AipRow): Promise<WebProtoView[]> {
b = b as WebBiz;
webGenShowDirect();
webGenShowStopDirect('main');
setWebGenAbortSlice(false);

webGenNewRun();
  const jobId = jobStartDirect('Web · ' + (b.name || 'prototipos'), { view: 'webs' });
  const resolved = webGenResolveModelData(modelId, mp);
  const mid = resolved.mid;
mp = resolved.mp;
  const wlog = webGenLogDirect;
  const wprog = webGenSetProgressDirect;
  const hb = webGenHeartbeatDirect;
  if (wlog) {
wlog('job start · ' + (b.name || '?'), 'info');
wlog(
'modelo elegido: ' + (mp[3] || mid) + ' · id=' + mid + ' · provider=' + (mp[1] || '—') + ' · sin timeout de app',
'info',
    );
  }
  try {
    const skN = getActiveWebSkillsData().length;
    const ws = webSkillNow();
    const hasBr = !!(ws && String(ws.brief || '').trim());
    const hasSc = !!(b.dna && b.dna.briefFromScore) || !!b.webBriefFromScore;

    if (ws && ws.repoUrl) {
      const frc = fetchRepoContextDirect;
      if (frc) {
        try {
          await frc(false);
        } catch (eRepo) {
safe(eRepo);
        }
      }
    }
    const ctxBlock = buildWebGenContextBlockData(b);
    if (wlog) {
wlog(
'contexto → skills:' + skN + ' · brief:' + (hasBr ? 'sí · ' + String(ws.brief || '').length + 'c' : 'no') +
' · score/rules:' + (hasSc || b.deep ? 'sí' : 'no') + ' · block:' + (ctxBlock ? ctxBlock.length : 0) + 'c',
'info',
      );
      if (hasBr)
wlog(
'BRIEF (inicio): ' + String(ws.brief).replace(/\s+/g, ' ').slice(0, 180) +
            (String(ws.brief).length > 180 ? '…' : ''),
'info',
        );
    }
    if (skN) {
      try {
getActiveWebSkillsData().forEach((sk) => {
          if (wlog) wlog('skill · ' + sk.name + ' · ' + String(sk.prompt || '').length + 'c', 'info');
        });
      } catch (eSk) {
safe(eSk);
      }
    }
  } catch (eCtx) {
safe(eCtx);
  }
  if (wprog) wprog(5);
  const styles = [
    { name: 'Editorial', brief: 'Editorial premium, serif, whitespace, strong CTA.' },
    { name: 'Líquido', brief: 'Dark glass, soft blurs, modern cards.' },
    { name: 'Directo', brief: 'Conversion-first, big buttons, short sections.' },
  ];
  const dna = (b.dna || {}) as WebDnaView;
  const colors = (dna.colors || ['#0a84ff', '#64d2ff', '#101425']).join(', ');
  const biz =
    (b.name || 'Negocio') + ' | ' + (b.sector || 'local') + ' | ' + (b.city || '') + ' | ' + (b.rating ?? 'N/D') +
'★ | colors ' + colors + ' | claim ' + (dna.tagline || '');
  const sys =
buildWebGenContextBlockData(b) +
'OUTPUT RULES (strict):\n' +
'1) Reply with ONLY a complete HTML5 document. First characters must be <!DOCTYPE html>\n' +
'2) No markdown, no ``` fences, no commentary before or after.\n' +
'3) Never refuse. Always output the full page.\n' +
'4) Inline CSS in <style>. Mobile-first. Sections: nav, hero+CTA, 3 services, social proof, contact.\n' +
'5) Reflect BUSINESS_RULES and BRIEF exactly (sector, city, tone, palette, score insights).\n' +
'Business one-liner: ' + biz;
  const prevProtos = (b.webProtos || []).filter((p) => p && p.html && !p.error); 
b.webProtos = [];
  const total = styles.length;
  function raceCall(st: { name: string; brief: string }, useMid?: string): Promise<string> {
    return (async function (): Promise<string> {
useMid = useMid || mid;
    let briefPrefix = '';
    try {
      const ws = webSkillNow();
      const ub = ws && ws.brief ? String(ws.brief).trim() : '';
      if (ub) briefPrefix = 'OBEDECE EL BRIEF DEL USUARIO (prioridad máxima):\n' + ub + '\n\n';
    } catch (eBr) {
safe(eBr);
    }
    const user =
briefPrefix + 'Build landing variant "' + st.name + '". Style: ' + st.brief +
' Hero title must include: ' + ((b as WebBiz).name || 'Negocio') + '. Output the full HTML document now.';

    const live = webGenLive(st.name);
    const callP = callAiGuard(useMid, sys + '\nVariant: ' + st.name, [{ role: 'user', content: user }], {
maxTokens: WEB_GEN_MAX_TOKENS,
temperature: 0.55,

signal: webGenSignal(),
onToken: live.onToken,
    });
    try {
      return await webGenWithTimeoutData(callP, WEB_GEN_TIMEOUT_MS, st.name);
    } finally {
      try {
live.done();
      } catch { /* noop */ }
    }
    })();
  }
  for (let i = 0; i < total; i++) {
    if (aborted()) {
      if (wlog) wlog('stopped by user', 'warn');
      break;
    }
    const st = styles[i];
    if (wprog) wprog(10 + Math.round((i / total) * 80));
    if (wlog) wlog('→ [' + (i + 1) + '/' + total + '] ' + st.name + ' · modelo ' + (mp[3] || mid) + ' (' + mid + ')', 'info');
    let html = null;
    let reply = '';
    const stopHb: () => void = (hb ? hb('generando "' + st.name + '"') : () => {}) as () => void;
    try {
reply = await raceCall(st, mid);
      const rawLen = String(reply || '').length;
      const rawPrev= String(reply || '').replace(/\s+/g, ' ').slice(0, 320);
      if (wlog) {
wlog('API ← ' + rawLen + ' chars', 'info');
        if (rawPrev) wlog(rawPrev + (rawLen > 320 ? '…' : ''), 'info');
      }
      try {
html = extractHtmlFromResponse(reply);
      } catch {
html = reply;
      }
    } catch (err) {
      const em = errTextH(err);
      if (em === 'aborted' || aborted() || /aborted/i.test(em)) {
        try {
stopHb();
        } catch (eHb) {
safe(eHb);
        }
        if (wlog) wlog('aborted at ' + st.name, 'warn');
        break;
      }
      if (wlog) {
wlog('API ERROR · ' + em, 'err');
wlog('→ Elige otro modelo en el picker y pulsa Analizar de nuevo', 'warn');
      }
    }
    try {
stopHb();
    } catch (eHb2) {
safe(eHb2);
    }
    if (!html || String(html).length < 120) {
      const why = reply
? 'respuesta ' + String(reply).length + ' chars no es HTML completo'
: 'sin respuesta del proveedor';
      if (wlog) {
wlog('✗ ' + st.name + ' · ' + why, 'err');
wlog('→ Cambia de modelo (picker arriba) y regenera. No se usa plantilla local.', 'warn');
      }
b.webProtos.push({
name: st.name,
html: '',
error: true,
errorMsg: why,
model: (mp && mp[3]) || mid,
at: Date.now(),
      });
    } else {
      if (wlog) wlog('✓ ' + st.name + ' · ' + Math.round(String(html).length / 1024) + ' KB', 'ok');
b.webProtos.push({ name: st.name, html: String(html), model: (mp && mp[3]) || mid, at: Date.now() });
    }
    try {
setWebGenModeSlice('standard');
      const rp = renderProtosDirect;
      if (rp) rp(b);
    } catch (eR) {
safe(eR);
    }
  }
  const okFresh = (b.webProtos || []).some((p) => p && p.html && !p.error);
  if (!okFresh && prevProtos.length) b.webProtos = prevProtos.concat(b.webProtos || []);
  if (b.dna) {
b.dna.model = (mp && mp[3]) || mid;
b.dna.company = (mp && (mp[2] || mp[1])) || '';
b.dna.hasRealProtos = b.webProtos.some((p) => p && p.html && !p.error);
b.dna.skill = webSkillName();
  }
  if (wprog) wprog(100);
  if (wlog) wlog('done · ' + b.webProtos.length + ' prototypes', b.webProtos.length ? 'ok' : 'warn');
  try {
    const la = logActivityDirect;
    if (la) la('Web generada · ' + (b.name || '') + ' · ' + b.webProtos.length + ' prototipos', 'webs');
  } catch (eLA) {
safe(eLA);
  }
  const hideStop = webGenHideStopDirect;
  if (hideStop) hideStop();
setWebGenAbortSlice(false);
  try {
    if (jobId) jobDoneDirect(jobId, b.webProtos.length + ' prototipos');
  } catch (eJ) {
safe(eJ);
  }
  return b.webProtos;
}

export function getWebProtosForModeData(b?: WebBiz | null): WebProtoView[] | null {
  if (!b) return null;
  const mode = genModeNow();
  if (mode === 'pro') {
    if (b.webProtosPro && b.webProtosPro.length) return b.webProtosPro;
    return null;
  }
  if (b.webProtos && b.webProtos.length) return b.webProtos;
  return null;
}

export function buildProtosHtmlData(b?: WebBiz | null, _forModal?: boolean): string {
b = b as WebBiz;
  const mode = genModeNow();
  const list = getWebProtosForModeData(b);
  if (!list) {
    if (!b.dna) return '';
    const dnaC = b.dna as WebDnaView;
    const c1 =
String((dnaC.colors && dnaC.colors[0]) || '#0a84ff').replace(/[^#0-9a-fA-F]/g, '').slice(0, 9) || '#0a84ff';
    const c2 =
String((dnaC.colors && dnaC.colors[1]) || '#64d2ff').replace(/[^#0-9a-fA-F]/g, '').slice(0, 9) || '#64d2ff';
    if (mode === 'pro') {
      return '<div class="proto-card proto-card-pending proto-card-pro-empty proto-card-compact"><div class="proto-head"><b>Web PRO</b><span>Elige 2–10 modelos y Generar</span></div></div>';
    }
    return ['Editorial', 'Líquido', 'Directo']
      .map(
        (name?) =>
'<div class="proto-card proto-card-pending"><div class="proto-head"><b>Prototipo ' + name +
'</b><span>Pulsa Analizar y generar</span></div>' +
'<div class="proto-iframe-wrap proto-placeholder" data-dyn="background:linear-gradient(140deg,' + c1 + ',' + c2 + ')"></div></div>',
      )
      .join('');
  }
  return list
    .map((v, idx) => {
      const args = JSON.stringify([b.id, idx]);
      const action =
'<div class="proto-actions u-row" >' +
'<button type="button" class="btn btn-mini btn-primary" data-act="goProposalFor" data-arg="' + escH(b.id) +
'">Usar en propuesta</button>' +
'<button type="button" class="btn btn-mini" data-act="downloadWebProto" data-args=\'' + args + '\'>Descargar</button>' +
'<button type="button" class="btn btn-mini" data-act="openProtoApple" data-args=\'' + args + '\'>Vista previa</button>' +
'<button type="button" class="btn btn-mini" data-act="openProtoFullscreen" data-args=\'' + args + '\'>Pantalla completa</button>' +
'</div>';

      if (mode === 'pro') {
        const tag = v.final ? 'Final unificado' : 'Borrador · ' + (v.model || '');
        const srcdocPro= String(v.html || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        const headCls = v.final ? 'proto-head proto-head-final' : 'proto-head';
        return (
'<div class="proto-card proto-card-real' + (v.final ? ' proto-card-final' : '') + '">' +
'<div class="' + headCls + '"><b>' + escH(v.name || 'Web ' + (idx + 1)) + '</b><span>' + escH(tag) + ' · ' +
Math.round(String(v.html || '').length / 1024) + ' KB' + (v.trimmed ? ' · truncado por cuota' : '') + '</span></div>' +
'<div class="proto-iframe-wrap' + (v.final ? ' proto-iframe-final' : '') + '"><iframe class="proto-iframe" sandbox="allow-scripts" srcdoc="' +
srcdocPro + '" title="Proto ' + escH(v.name || '') + '"></iframe></div>' +
action + '</div>'
        );
      }
      if (v.error || !v.html) {
        return (
'<div class="proto-card proto-card-error">' +
'<div class="proto-head"><b>' + escH(v.name || 'Prototipo ' + (idx + 1)) + '</b><span class="err-tag">Sin HTML</span></div>' +
'<div class="proto-error-body"><p>' + escH(v.errorMsg || 'El modelo no devolvió HTML usable.') + '</p>' +
'<p class="dim">Cambia el modelo en el picker y vuelve a generar.</p></div></div>'
        );
      }
      const srcdoc= String(v.html || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return (
'<div class="proto-card proto-card-real"><div class="proto-head"><b>' + escH(v.name || 'Prototipo ' + (idx + 1)) +
'</b><span>HTML real · ' + escH(v.model || '') + (v.trimmed ? ' · truncado por cuota' : '') + '</span></div>' +
'<div class="proto-iframe-wrap"><iframe class="proto-iframe" sandbox="allow-scripts" srcdoc="' + srcdoc +
'" title="Proto ' + escH(v.name || '') + '"></iframe></div>' +
action + '</div>'
      );
    })
    .join('');
}

export function buildProtosStateData(b?: WebBiz | null): ProtosCardsState {
b = b as WebBiz;
  const mode = genModeNow();
  const list = getWebProtosForModeData(b);
  if (!list) {
    if (!b.dna) return { kind: 'none' };
    const dnaC = b.dna as WebDnaView;
    const c1 =
String((dnaC.colors && dnaC.colors[0]) || '#0a84ff').replace(/[^#0-9a-fA-F]/g, '').slice(0, 9) || '#0a84ff';
    const c2 =
String((dnaC.colors && dnaC.colors[1]) || '#64d2ff').replace(/[^#0-9a-fA-F]/g, '').slice(0, 9) || '#64d2ff';
    if (mode === 'pro') return { kind: 'pending-pro' };
    return { kind: 'pending-list', names: ['Editorial', 'Líquido', 'Directo'], c1, c2 };
  }
  return {
kind: 'cards',
pro: mode === 'pro',
cards: list.map((v, idx) => {
      const tag = v.final ? 'Final unificado' : 'Borrador · ' + (v.model || '');
      return {
name: v.name || (mode === 'pro' ? 'Web ' + (idx + 1) : 'Prototipo ' + (idx + 1)),
tag,
kb: String(Math.round(String(v.html || '').length / 1024)),
trimmed: !!v.trimmed,
final: !!v.final,
error: !!v.error,
errorMsg: v.errorMsg || 'El modelo no devolvió HTML usable.',
model: String(v.model || ''),
srcdoc: String(v.html || ''),
bizId: b.id || '',
idx,
argsJson: JSON.stringify([b.id, idx]),
      };
    }),
  };
}

export function webMktBizContextData(b?: WebBiz | null): string {
  if (!b) return '';
  if (!b.dna) {
    const g = genDnaForDirect;
    if (g) {
      try {
g(b);
      } catch (e) {
safe(e);
      }
    }
  }
  const dna = (b.dna || {}) as WebDnaView;
  return [
'Negocio: ' + (b.name || ''),
'Sector: ' + (b.sector || ''),
'Ciudad: ' + (b.city || dna.city || ''),
'Rating: ' + (b.rating ? b.rating : 'N/D') + ' (' + (b.reviews ?? 0) + ' reseñas)',
'Paleta: ' + ((dna.colors || []).join(', ')),
'Claim: ' + (dna.tagline || ''),
'Brief Score: ' + (dna.briefFromScore || b.webBriefFromScore || ''),
'Tel: ' + (dna.phone || b.phone || ''),
'Web actual: ' + (dna.website || b.website || ''),
  ]
    .filter(Boolean)
    .join('\n');
}
