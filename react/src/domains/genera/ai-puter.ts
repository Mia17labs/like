import { aipList, ensureMediaProviderModelsDirect, keybag, mediaGenPollinationsDirect, mediaTestProviderDirect, persistNow, refreshMediaModelsDirect, renderAIDirect, renderMediaCatalogDirect, renderMediaDirect, safe, syncApiGateUIDirect, syncPuterModelsDirect, testPuterDirect, toast, viewNow, apiModelIdData } from './ai-base';
import type { AipRow, _Puter } from './ai-base';
import { puterExtractText } from './aimsgs';
import { syncConnFromS, setConnSlice } from '../../store/slices/conn';
import { errText as errTextDirect, promiseTimeout as promiseTimeoutDirect } from '../../lib/utils';
import { ensurePuterSdkData, getPuter as getPuterSdk } from '../../lib/puter-sdk';
import { isMediaModel as isMediaModelDirect } from './models';
export function puterReadyData(): boolean {
  try {
    const p = getPuterSdk() as unknown as _Puter | undefined;
    return typeof p !== 'undefined' && !!(p && p.ai && typeof p.ai.chat === 'function');
  } catch {
    return false;
  }
}

export function togglePuterData(on?: boolean): boolean {
  try {
setConnSlice({ puterEnabled: !!on });
  } catch (e) {
safe(e);
  }
persistNow();
toast(on ? 'Puter.js conectado' : 'Puter.js desactivado', 'ok', 'puter');
  if (viewNow() === 'ia') {
    try {
renderAIDirect();
    } catch (e) {
safe(e);
    }
  }
  try {
refreshMediaModelsDirect(true);
  } catch (e) {
safe(e);
  }
  return !!on;
}

export function togglePollinationsData(on?: boolean): boolean {
  try {
setConnSlice({ pollinationsEnabled: !!on });
  } catch (e) {
safe(e);
  }
persistNow();
toast(on ? 'Pollinations activado · modelos en Fotos' : 'Pollinations oculto');
  try {
syncApiGateUIDirect('pollinations');
  } catch (eS) {
safe(eS);
  }
  try {
ensureMediaProviderModelsDirect();
renderMediaCatalogDirect();
  } catch (e) {
safe(e);
  }
  try {
refreshMediaModelsDirect(true);
  } catch (e) {
safe(e);
  }
  if (viewNow() === 'media') {
    try {
renderMediaDirect();
    } catch (e) {
safe(e);
    }
  }
  return !!on;
}

export async function testPollinationsData(): Promise<boolean> {
  try {
syncConnFromS();
  } catch (e) {
safe(e);
  }
  try {
ensureMediaProviderModelsDirect();
    const prompt = 'minimal abstract blue gradient soft light';
    const results = await mediaGenPollinationsDirect(prompt, 1, 'flux') as Array<{ url?: string }> | null;
    if (!results || !results.length || !results[0].url) throw new Error('No image URL');
    try {
setConnSlice({ pollinationsEnabled: true });
    } catch (e) {
safe(e);
    }
persistNow();
toast('Pollinations OK · Flux listo en Media/Chat');
    try {
refreshMediaModelsDirect(true);
    } catch (e) {
safe(e);
    }
    return true;
  } catch (e) {
toast('Pollinations test failed: ' + errTextDirect(e), 'err');
    return false;
  }
}

export async function testMediaProviderData(prov?: string): Promise<boolean> {
  const { keys, conn } = keybag();
  const key = (keys && keys[prov || '']) || (conn && conn[prov || '']) || '';
  if (!key && prov !== 'pollinations') {
toast('Save API key first', 'warn');
    return false;
  }
toast('Testing ' + prov + '…');
  try {
    if (prov === 'pollinations') return testPollinationsData();
    await mediaTestProviderDirect(prov);
toast(prov + ' OK');
  try {
ensureMediaProviderModelsDirect();
  } catch (e) {
safe(e);
  }
    try {
refreshMediaModelsDirect(true);
    } catch (e) {
safe(e);
    }
    return true;
  } catch (e) {
toast(prov + ' test failed: ' + errTextDirect(e), 'err');
    return false;
  }
}

export async function puterSignInData(): Promise<boolean> {
  try {
    try {
toast('Cargando Puter.js…', 'info');
      await ensurePuterSdkData();
    } catch { /* */ }
    const p = getPuterSdk() as unknown as _Puter | undefined;
    if (typeof p === 'undefined') {
toast('Puter.js no cargado', 'warn');
      return false;
    }
    if (p.auth && typeof p.auth.signIn === 'function') {
      await p.auth.signIn();
toast('Puter.js conectado', 'ok', 'puter');
    } else if (typeof p.ui !== 'undefined' && p.ui.authenticateWithPuter) {
      await p.ui.authenticateWithPuter();
toast('Puter.js conectado', 'ok', 'puter');
    } else {
toast('Abre puter.com e inicia sesión en el mismo navegador, o usa Probar Puter', 'warn');
      return false;
    }
    try {
      await testPuterDirect();
    } catch (e) {
safe(e);
    }
    return true;
  } catch (e) {
toast('Puter login: ' + errTextDirect(e), 'err');
    return false;
  }
}

export async function testPuterData(): Promise<{ ok: boolean; text?: string; error?: string }> {
  try {
    if (!puterReadyData()) {
      try {
        await ensurePuterSdkData();
      } catch { /* */ }
    }
    if (!puterReadyData()) throw new Error('SDK Puter no disponible (¿bloqueo de red/CDN?)');
    try {
setConnSlice({ puterEnabled: true });
    } catch (e) {
safe(e);
    }
    let testModel: string | number = 'gpt-6-luna';
    try {
      const cand = aipList().find(function (p: AipRow) {
        if (!(p && p[1] === 'puter')) return false;
        try {
          return !isMediaModelDirect(p);
        } catch (e) {
safe(e);
          return true;
        }
      });
      if (cand && cand[0]) testModel = cand[0];

      if (cand) {
        try {
          const real = apiModelIdData(cand);
          if (real) testModel = real;
        } catch (e) {
safe(e);
        }
      }
    } catch {
      /* noop */
    }
    const p = getPuterSdk() as unknown as _Puter | undefined;
    if (!p || !p.ai || typeof p.ai.chat !== 'function') throw new Error('Puter.js no está cargado.');
    const resp: unknown = await promiseTimeoutDirect(p.ai.chat([{ role: 'user', content: 'Responde solo: OK' }], { model: testModel }) as Promise<unknown>, 45000, 'Puter');
    let text = '';
    try {
text = puterExtractText(resp) || '';
    } catch (e) {
safe(e);
    }
persistNow();
toast('Puter.js conectado', 'ok', 'puter');
    try {
      await syncPuterModelsDirect(true);
    } catch (e) {
safe(e);
    }
    if (viewNow() === 'ia') {
      try {
renderAIDirect();
      } catch (e) {
safe(e);
      }
    }
    try {
refreshMediaModelsDirect(true);
    } catch (e) {
safe(e);
    }
    return { ok: true, text: text ? String(text).slice(0, 40) : 'listo' };
  } catch (e) {
    let msg: string = errTextDirect(e, 'error');
    if (/429|rate|quota|Too Many/i.test(msg)) msg = 'Límite de uso Puter (429). Espera o inicia sesión en puter.com';
    else if (/Failed to fetch|NetworkError|WebSocket|ECONN/i.test(msg)) msg = 'Red/WebSocket Puter falló (SDK). Comprueba conexión o usa otro proveedor';
toast('Puter: ' + msg, 'err');
    return { ok: false, error: msg };
  }
}
