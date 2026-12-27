import { useEffect, useState } from 'react';
import { edgeCall } from '../../lib/ai-edge';
import { supabaseReady } from '../../lib/supabase';
import { toast } from '../../lib/dom';
import { teamKeyDel, teamKeySet } from '../../lib/ai-team';
import { resolveAct } from '../../lib/events';

const PROVS: Array<[string, string, string]> = [
  ['openrouter', 'OpenRouter (IA texto)', 'sk-or-v1-...'],
  ['google', 'Google Gemini (IA texto)', 'AIzaSy… o AQ…'],
];

export function TeamKeysCard(): React.JSX.Element | null {
  const [scope, setScope] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const load = () => {
    void (async () => {
      const next: Record<string, string> = {};
      for (const [p] of PROVS) {
        try {
          const j = await edgeCall({ action: 'has-key', provider: p });
          if (j && j.ok === true) {
            if ((j as { scope?: unknown }).scope === 'team') next[p] = 'team';
            else if ((j as { has?: unknown }).has === true) next[p] = 'own';
          }
        } catch { /* noop */ }
      }
      setScope(next);
    })();
  };

  useEffect(() => {
    if (supabaseReady()) load();
  }, []);

  const save = (prov: string, field: string) => {
    const el = document.getElementById(field) as HTMLInputElement | null;
    const v = String((el && el.value) || '');
    if (v.length < 8) {
      toast('Pega primero la clave en el campo', 'warn');
      return;
    }
    setBusy(true);
    void teamKeySet(prov, v).then(function (r) {
      setBusy(false);
      if (!r.ok) {
        toast('No se guardó: ' + (r.error || 'error'), 'err');
        return;
      }
      try {
        if (el) el.value = '';
      } catch { /* noop */ }
      toast('Clave de equipo guardada (Vault)', 'ok');
      load();
    });
  };

  const del = (prov: string) => {
    try {
      if (!confirm('Quitar la clave de equipo de ' + prov + '?')) return;
    } catch { /* noop */ }
    setBusy(true);
    void teamKeyDel(prov).then(function (r) {
      setBusy(false);
      toast(r.ok ? 'Clave de equipo borrada' : 'No se borró: ' + (r.error || 'error'), r.ok ? 'ok' : 'err');
      load();
    });
  };

  if (!supabaseReady()) return null;

  return (
    <div className="card card-pad">
      <div className="card-title">Claves de equipo (servidor)</div>
      <div className="card-sub">Fijadas por admin en Vault. El equipo las usa según su acceso, sin verlas ni guardarlas.</div>
      {PROVS.map(([p, label, ph]) => (
        <div className="prop-field" key={p}>
          <label>
            {label}{' '}
            {scope[p] === 'team' ? <span className="chip">Equipo</span> : scope[p] === 'own' ? <span className="chip">Propia en servidor</span> : null}
          </label>
          <div className="u-row">
            <input type="password" id={'teamKey-' + p} className="input" placeholder={ph} autoComplete="off" aria-label={ph} />
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => save(p, 'teamKey-' + p)}>
              Fijar equipo
            </button>
            <button type="button" className="btn btn-mini" disabled={busy} onClick={() => del(p)}>
              Quitar
            </button>
          </div>
        </div>
      ))}
      <OrModelBox />
    </div>
  );
}

export function OrModelBox(): React.JSX.Element | null {
  const [st, setSt] = useState<{ n: number; free: number; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!supabaseReady()) return null;
  const detect = () => {
    let f: unknown = null;
    try {
      f = resolveAct('detectOpenRouterModels');
    } catch { /* sin mpick: noop */ }
    if (typeof f !== 'function') {
      toast('Detección no disponible en este build', 'err');
      return;
    }
    setBusy(true);
    void Promise.resolve()
      .then(() => (f as () => Promise<{ rows?: unknown; freeN?: unknown; error?: unknown }>)())
      .then((r) => {
        setBusy(false);
        const n = Number((r && r.rows) || 0);
        const free = Number((r && r.freeN) || 0);
        const err = String((r && r.error) || '');
        setSt({ n, free, msg: err });
        toast(err ? 'No se detectó: ' + err : 'OpenRouter: ' + n + ' modelos (' + free + ' gratis)', err ? 'err' : 'ok');
      })
      .catch(() => {
        setBusy(false);
        setSt({ n: 0, free: 0, msg: 'red' });
        toast('No se detectó: red', 'err');
      });
  };
  return (
    <div className="prop-field u-mt8">
      <label>
        Modelos OpenRouter{' '}
        {st ? <span className="chip">{st.n + ' · ' + st.free + ' gratis'}</span> : <span className="chip">Sin detectar</span>}
      </label>
      {st && st.msg ? <div className="dim small">{st.msg}</div> : null}
      <div className="u-row">
        <button type="button" className="btn btn-mini" disabled={busy} onClick={detect}>
          {busy ? 'Detectando…' : 'Detectar modelos'}
        </button>
      </div>
    </div>
  );
}
