import { httpGuard, keybag, safe, toast } from './ai-base';
import type { OcTurn } from './ai-base';
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { getTerm, setTermSlice } from '../../store/slices/term';
import { errText as errTextDirect } from '../../lib/utils';
export function opencodeCfgData(): { url: string; user: string; pass: string } {
  const { conn } = keybag();
  return {
url: String((conn && conn.opencodeUrl) || 'http://127.0.0.1:4096').replace(/\/+$/, ''),
user: (conn && conn.opencodeUser) || 'opencode',
pass: (conn && conn.opencodePass) || '',
  };
}

export function opencodeReadyData(): boolean {
  const c = opencodeCfgData();
  try {
syncConnFromS();
    const cn = getConn() || {};
    return !!(c.url && cn.opencodeOn);
  } catch {
    return false;
  }
}

export function opencodeHeadersData() {
  const c = opencodeCfgData();
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (c.pass) {
    try {
      const b = (globalThis).btoa;
      if (typeof b === 'function') h.Authorization = 'Basic ' + b(c.user + ':' + c.pass);
    } catch (e) {
safe(e);
    }
  }
  return h;
}

export async function opencodeTestData(): Promise<unknown> {
  const c = opencodeCfgData();
  const r = await httpGuard(c.url + '/global/health', { headers: opencodeHeadersData() }, 8000);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json().catch(function () {
    return {};
  });
}

export async function opencodeChatData(prompt?: string): Promise<string> {
  const c = opencodeCfgData();
  if (!opencodeReadyData()) return Promise.reject(new Error('Conecta OpenCode en Conexiones 1·Inteligencia'));
  const r = await httpGuard(c.url + '/session', {
method: 'POST',
headers: opencodeHeadersData(),
body: JSON.stringify({ title: 'MiaLike · ' + new Date().toISOString().slice(0, 16) }),
  }, 15000);
  if (!r.ok) throw new Error('sesión HTTP ' + r.status);
  const s = await r.json();
  const id = s && s.id;
  if (!id) throw new Error('sesión sin id');
  const r2 = await httpGuard(c.url + '/session/' + encodeURIComponent(id) + '/message', {
method: 'POST',
headers: opencodeHeadersData(),
body: JSON.stringify({ parts: [{ type: 'text', text: String(prompt || '') }] }),
  }, 120000);
  if (!r2.ok) throw new Error('mensaje HTTP ' + r2.status);
  const j = await r2.json();
  const parts = (j && j.parts) || (Array.isArray(j) ? j : []);
  const txt = parts.map(function (p: { text?: unknown }) {
    return (p && p.text) || '';
  }).filter(Boolean).join('\n');
  if (!txt) throw new Error('respuesta vacía del agente');
  return txt;
}

export async function termOpenCodeSendData(q?: string): Promise<{ id: string; ok?: boolean }> {
  const query = String(q || '').trim();
  if (!query) {
toast('Escribe un mensaje para el agente', 'warn');
    return { id: '', ok: false };
  }
  if (!opencodeReadyData()) {
toast('OpenCode no conectado: arranca `opencode serve` o envía normal con Enter', 'warn');
    return { id: '', ok: false };
  }
  const ocId = 'oc' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const patch = (txt?: string | null, err?: string | null): void => {
    try {
      let turns: OcTurn[] = [];
      try {
turns = (getTerm()?.ocTurns as unknown as OcTurn[]) || [];
      } catch (e) {
safe(e);
      }
setTermSlice({
ocTurns: turns.map(function (t?: OcTurn) {
          if (!t || t.id !== ocId) return t;
          return { id: t.id, q: t.q, txt: txt !== undefined ? txt : t.txt, err: err !== undefined ? err : t.err };
        }),
      });
    } catch (e2) {
safe(e2);
    }
  };
  try {
    let turns: OcTurn[] = [];
    try {
turns = (getTerm()?.ocTurns as unknown as OcTurn[]) || [];
    } catch (e) {
safe(e);
    }
setTermSlice({ ocTurns: [...turns, { id: ocId, q: query, txt: null, err: null }] });
  } catch (e0) {
safe(e0);
  }
  try {
    const txt: string = await opencodeChatData(query);
patch(txt, null);
    return { id: ocId, ok: true };
  } catch (e) {
patch(null, errTextDirect(e, 'error'));
toast('OpenCode: ' + errTextDirect(e, 'error'), 'err');
    return { id: ocId, ok: false };
  }
}
