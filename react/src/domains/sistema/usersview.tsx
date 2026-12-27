import { getCustomCities, syncCustomCitiesFromS } from '../../store/slices/commerce';
import { getBiz, syncBizFromS } from '../../store/slices/biz';

function realZones(users?: Array<{ zone?: string }>): string[] {
  const out: string[] = [];
  function push(v?: string | null) {
    const s = String(v || '').trim();
    if (!s || s === 'ALL' || out.indexOf(s) >= 0) return;
out.push(s);
  }
  (users || []).forEach((u) => { if (u && u.zone) push(u.zone); });
  try {
syncCustomCitiesFromS();
    (getCustomCities() || []).forEach((c) => { if (c && c.cc) push(c.cc); });
  } catch { /* noop */ }
  try {
syncBizFromS();
    (getBiz() || []).forEach((b) => { if (b && b.country) push(b.country); });
  } catch { /* noop */ }
  return out.sort();
}

import { useView } from '../../store/slices/view';
import { useEffect } from 'react';

import { mountView } from '../../core/viewmount';
function ensureAdmin(): void {
  void mountView('admin');
}

import { useUsers } from '../../store/slices/users';
import { useBiz } from '../../store/slices/biz';
import { getAuth, useAuth } from '../../store/slices/auth';
import { isAdminUser } from './auth';
import { ROLES } from './auth-run';
import { UsersAdmin, UsersStats } from './misc';
import { callHelpToggle } from './help';

import { addUserData } from './admin-run';
import { supabaseReady } from '../../lib/supabase';
import { UsersSbView } from './users-sb';

export function UsersView(): React.JSX.Element {
  const view = useView();
useEffect(() => { ensureAdmin(); }, []);
  const users = useUsers();
  const biz = useBiz();
useAuth();
  
  if (supabaseReady()) return <UsersSbView />;

  const addUserNow = () => {
    try {
      const q = (id: string): string => {
        try {
          return String((document.getElementById(id) as HTMLInputElement)?.value || '');
        } catch {
          return '';
        }
      };
      const r = addUserData({ name: q('newUserName'), email: q('newUserEmail'), role: q('newUserRole') || 'comercial', phone: q('newUserPhone'), zone: q('newUserZone') || 'ALL' });
      if (!r || !r.ok) return;
      for (const id of ['newUserName', 'newUserEmail', 'newUserPhone']) {
        try {
          (document.getElementById(id) as HTMLInputElement).value = '';
        } catch {
          /* noop */
        }
      }
    } catch {
      /* noop */
    }
  };
  const me = users.find((x) => x && x.id === getAuth().userId && x.active !== false) || null;
  const admin = isAdminUser(me);
  const rows = admin ? users.map((u) => {
    const mine = u.id === getAuth().userId;
    const leads = biz.filter((b) => b && b.ownerId === u.id).length;
    const admins = users.filter((x) => x && x.role === 'admin' && x.active).length;
    return {
id: u.id, name: u.name, email: u.email, phone: u.phone, zone: u.zone,
notes: u.notes, role: u.role,
roleOpts: Object.keys(ROLES).map((r: string) => ({ v: r, label: ROLES[r].label })),
wm: u.workMode === 'sell' ? 'sell' : 'full',
active: !!u.active, me: mine, leads: leads,
deletable: !(mine || (u.role === 'admin' && admins <= 1)),
    };
  }) : [];
  const stats = {
n: users.length,
com: users.filter((u) => u && u.role === 'comercial').length,
sell: users.filter((u) => u && u.workMode === 'sell').length,
act: users.filter((u) => u && u.active).length,
  };
  return (
    <section className={view === 'users' ? 'view active' : 'view'} id="view-users">
<div className="view-head">
<h2>
Panel de usuarios{' '}
<button
type="button"
className="help-dot help-dot--sm"
onClick={(e) => callHelpToggle(e.currentTarget as Element, e)}
data-arg="users"
data-help-key="users"
aria-label="Ayuda: Panel de usuarios"
aria-expanded="false"
          >
?
          </button>
</h2>
<p>
Roles: <b>Admin</b>, <b>Comercial</b> (cierra por WhatsApp/Email), <b>Agente</b> y <b>Solo lectura</b>. Los
          comerciales reciben leads del piloto en round-robin.
        </p>
</div>
<div id="usersStats" className="u-row-mb14">{admin ? <UsersStats s={stats} /> : null}</div>
<div className="card card-pad u-mb16">
<div className="card-title">Alta de usuario</div>
<div className="grid g3">
<div className="prop-field u-m0">
<label htmlFor="newUserName">Nombre</label>
<input type="text" id="newUserName" className="input" placeholder="Nombre y apellidos" aria-label="Nombre y apellidos" />
</div>
<div className="prop-field u-m0">
<label htmlFor="newUserEmail">Email</label>
<input
type="email"
id="newUserEmail"
className="input"
placeholder="correo de contacto"
aria-label="correo de contacto"
            />
</div>
<div className="prop-field u-m0">
<label htmlFor="newUserRole">Rol</label>
<select id="newUserRole" className="input" defaultValue="comercial">
{Object.keys(ROLES).map((r: string) => (
<option key={r} value={r}>{ROLES[r].label}</option>
              ))}
</select>
</div>
<div className="prop-field u-m0">
<label htmlFor="newUserPhone">Teléfono (WA)</label>
<input type="text" id="newUserPhone" className="input" placeholder="+34 600…" />
</div>
<div className="prop-field u-m0">
<label htmlFor="newUserZone">Zona</label>
<select id="newUserZone" className="input" defaultValue="ALL">
<option key="ALL" value="ALL">All</option>
{realZones(users).map((z) => (
                <option key={z} value={z}>
{z}
</option>
              ))}
</select>
</div>
</div>
<button type="button" className="btn btn-primary u-mt12" id="btnAddUser" onClick={addUserNow}>
Crear usuario
        </button>
</div>
<div className="card card-pad u-mb16">
<div className="card-title">Qué puede cada rol</div>
<div className="role-legend">
{Object.keys(ROLES).map((r: string) => (
<div key={r} className="role-legend-row">
<b>{ROLES[r].label}</b>
<span>{ROLES[r].desc}</span>
</div>
          ))}
</div>
</div>
<div className="card card-pad">
<div className="card-title">Equipo</div>
<div className="card-sub">«Enter como» cambia la sesión local (simula login hasta tener backend).</div>
<div id="usersBody"><UsersAdmin d={{ gate: !admin, rows: rows, stats: { n: 0, com: 0, sell: 0, act: 0 } }} /></div>
</div>
</section>
  );
}
