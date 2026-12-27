import { useEffect, useState } from 'react';
import { useView } from '../../store/slices/view';
import { getAuth } from '../../store/slices/auth';
import { getUsers, patchUserSlice, useUsers } from '../../store/slices/users';
import { canManageTeamUser } from './auth';
import { ROLES } from './auth-run';
import { callHelpToggle } from './help';
import { toast } from '../../lib/dom';
import { avatarPresetSrc, avatarSrcOk, changeOwnPasswordData, myAvatarData, renameUserData, setAvatarData, teamDelete, teamErrText, teamInvite, teamList, teamSetActive, teamSetRole, type TeamUser } from '../../lib/ai-team';

export function MiCuentaCard(): React.JSX.Element {
  const users = useUsers();
  const [meId] = useState(() => {
    try {
      return (getAuth() || {}).userId || '';
    } catch {
      return '';
    }
  });
  const mine = ((users || []).find((u) => u && u.id === meId) || null) as unknown as TeamUser | null;
  const admin = !!mine && mine.role === 'admin';
  const mineDisplay = (mine && mine.display) || '';
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [avatar, setAvatar] = useState('');
  useEffect(() => {
    setName(mineDisplay);
  }, [mineDisplay]);
  
  useEffect(() => {
    let alive = true;
    void myAvatarData().then((a) => {
      if (alive && a) setAvatar(a);
    });
    return () => { alive = false; };
  }, [meId]);
  const pickAvatar = (src: string) => {
    setBusy(true);
    void setAvatarData(src).then(function (r) {
      setBusy(false);
      if (!r.ok) toast('No se guardó: ' + teamErrText(r.error), 'err');
      else {
        setAvatar(src);
        try { patchUserSlice(meId, { avatar: src }); } catch { /* noop */ }
        toast('Avatar actualizado (se verá en el chat de equipo)', 'ok');
      }
    });
  };
  const save = () => {
    const nn = name.trim();
    const cur = mineDisplay;
    const wantName = !!nn && nn !== cur;
    const wantPass = !!pass;
    if (!wantName && !wantPass) {
      toast('Nada que guardar', 'warn');
      return;
    }
    const jobs: Array<Promise<{ ok: boolean; error?: string }>> = [];
    if (wantName) jobs.push(renameUserData(meId, nn, { id: meId, admin }));
    if (wantPass) jobs.push(changeOwnPasswordData(pass));
    setBusy(true);
    void Promise.all(jobs).then(function (rs) {
      setBusy(false);
      const bad = rs.find((r) => !r.ok);
      if (bad) {
        toast('No se guardó: ' + teamErrText(bad.error), 'err');
        return;
      }
      if (wantName) {
        try { patchUserSlice(meId, { name: nn }); } catch { /* noop */ }
      }
      setPass('');
      toast('Cuenta actualizada' + (wantPass ? ' (contraseña cambiada: otros navegadores pedirán entrar de nuevo)' : ''), 'ok');
    });
  };
  if (!meId) return <></>;
  return (
    <div className="card card-pad u-mb16">
      <div className="card-title">Mi cuenta</div>
      <div className="grid g2">
        <div className="prop-field u-m0">
          <label htmlFor="sbMyName">Mi nombre</label>
          <input type="text" id="sbMyName" className="input" placeholder="Nombre y apellidos" aria-label="Mi nombre" value={name} onChange={(e) => setName((e.target as HTMLInputElement).value)} />
        </div>
        <div className="prop-field u-m0">
          <label htmlFor="sbMyPass">Nueva contraseña (vacía = no cambia)</label>
          <input type="password" id="sbMyPass" className="input" placeholder="mínimo 8" aria-label="Nueva contraseña" autoComplete="new-password" value={pass} onChange={(e) => setPass((e.target as HTMLInputElement).value)} />
        </div>
      </div>
      <div className="dim small u-mt8">{(mine && mine.email) || ''}</div>
      <div className="prop-field u-mt8">
        <label>Avatar (se ve en el chat de equipo){avatar ? '' : ' · sin elegir'}</label>
        <div className="avatar-picker">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
            const src = avatarPresetSrc(n);
            const cur = avatar === src;
            return (
              <button key={n} type="button" className="avatar-pick" onClick={() => pickAvatar(src)} title={'Avatar ' + n + (cur ? ' (actual)' : '')} aria-label={'Elegir avatar ' + n} aria-pressed={cur} disabled={busy}>
                <img src={src} alt="" width="32" height="32" loading="lazy" />
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" className="btn btn-primary u-mt12" onClick={save} disabled={busy}>
        Guardar mi cuenta
      </button>
    </div>
  );
}

export function UsersSbView(): React.JSX.Element {
  const view = useView();
  const [users, setUsers] = useState<TeamUser[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [me] = useState(() => {
    try {
      return (getAuth() || {}).userId || '';
    } catch {
      return '';
    }
  });
  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');

  const load = () => {
    setBusy(true);
    setErr('');
    
    let mgr = false;
    try {
      const uid = ((getAuth() || {}).userId || '') as string;
      const meRow = (getUsers() || []).find((x) => x && x.id === uid);
      mgr = canManageTeamUser(meRow || null);
    } catch { mgr = false; }
    if (!mgr) {
      setBusy(false);
      setUsers([]);
      setErr('Solo jefatura o administración pueden ver el listado del equipo.');
      return;
    }
    void teamList().then(function (r) {
      setBusy(false);
      if (r.ok) {
        setUsers(r.users || []);
        
        try {
          for (const u of (r.users || [])) patchUserSlice(u.id, { avatar: avatarSrcOk(u.avatar) ? u.avatar : '' });
        } catch { /* noop */ }
      } else setErr(teamErrText(r.error));
    });
  };

  useEffect(() => {
    load();
  }, []);

  const invite = () => {
    const q = (id: string): string => {
      try {
        return String((document.getElementById(id) as HTMLInputElement)?.value || '');
      } catch {
        return '';
      }
    };
    const email = q('sbNewEmail').trim();
    const pass = q('sbNewPass');
    const role = q('sbNewRole') || 'comercial';
    const display = q('sbNewName').trim();
    if (!email || pass.length < 12 || pass.length > 128) {
      toast('Email + contraseña (12-128)', 'warn');
      return;
    }
    setBusy(true);
    void teamInvite(email, pass, role, display).then(function (r) {
      setBusy(false);
      if (!r.ok) {
        toast('No se creó: ' + teamErrText(r.error), 'err');
        return;
      }
      toast('Usuario creado', 'ok');
      try {
        (document.getElementById('sbNewEmail') as HTMLInputElement).value = '';
        (document.getElementById('sbNewPass') as HTMLInputElement).value = '';
        (document.getElementById('sbNewName') as HTMLInputElement).value = '';
      } catch { /* noop */ }
      load();
    });
  };

  const changeRole = (id: string, role: string, label: string) => {
    setBusy(true);
    void teamSetRole(id, role).then(function (r) {
      setBusy(false);
      if (!r.ok) toast('No se cambió: ' + teamErrText(r.error), 'err');
      else toast('Rol actualizado a ' + label, 'ok');
      load();
    });
  };

  const changeActive = (id: string, active: boolean, who: string) => {
    setBusy(true);
    void teamSetActive(id, active).then(function (r) {
      setBusy(false);
      if (!r.ok) toast('No se cambió: ' + teamErrText(r.error), 'err');
      else toast(who + (active ? ' activado' : ' desactivado'), 'ok');
      load();
    });
  };

  const saveName = (id: string) => {
    const nn = editName.trim();
    if (!nn) {
      toast('Nombre vacío', 'warn');
      return;
    }
    setBusy(true);
    void renameUserData(id, nn, { id: me, admin: true }).then(function (r) {
      setBusy(false);
      if (!r.ok) toast('No se renombró: ' + teamErrText(r.error), 'err');
      else toast('Nombre actualizado', 'ok');
      setEditId('');
      load();
    });
  };

  const remove = (id: string) => {
    try {
      if (!confirm('Eliminar usuario del equipo (Supabase)?')) return;
    } catch { /* noop */ }
    setBusy(true);
    void teamDelete(id).then(function (r) {
      setBusy(false);
      if (!r.ok) toast('No se borró: ' + teamErrText(r.error), 'err');
      else toast('Usuario eliminado', 'ok');
      load();
    });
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
        <p>Equipo real en Supabase: alta con contraseña, roles, activar/desactivar y borrado. Solo admin.</p>
      </div>
      <MiCuentaCard />
      <div className="card card-pad u-mb16">
        <div className="card-title">Alta de usuario</div>
        <div className="grid g3">
          <div className="prop-field u-m0">
            <label htmlFor="sbNewName">Nombre</label>
            <input type="text" id="sbNewName" className="input" placeholder="Nombre y apellidos" aria-label="Nombre y apellidos" />
          </div>
          <div className="prop-field u-m0">
            <label htmlFor="sbNewEmail">Email (login)</label>
            <input type="email" id="sbNewEmail" className="input" placeholder="correo@login" aria-label="correo@login" />
          </div>
          <div className="prop-field u-m0">
            <label htmlFor="sbNewPass">Contraseña inicial</label>
            <input type="password" id="sbNewPass" className="input" placeholder="mínimo 12" aria-label="mínimo 12" autoComplete="new-password" />
          </div>
          <div className="prop-field u-m0">
            <label htmlFor="sbNewRole">Rol</label>
            <select id="sbNewRole" className="input" defaultValue="comercial">
              {Object.keys(ROLES).map((r: string) => (
                <option key={r} value={r}>
                  {ROLES[r].label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button type="button" className="btn btn-primary u-mt12" id="btnAddUser" onClick={invite} disabled={busy}>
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
        {err ? <p className="empty">Error: {err}</p> : null}
        {users === null && !err ? <p className="empty">Cargando…</p> : null}
        {users && !users.length ? <p className="empty">Sin usuarios.</p> : null}
        {(users || []).map((u) => {
          const mine = u.id === me;
          return (
            <div key={u.id} className={'user-row' + (u.active ? '' : ' dim')}>
              <div className="user-main">
                {editId === u.id ? (
                  <>
                    <input type="text" className="input" aria-label={'Nombre de ' + u.email} value={editName} onChange={(e) => setEditName((e.target as HTMLInputElement).value)} />
                    <span>{u.email}</span>
                  </>
                ) : (
                  <>
                    <b>{u.display || u.email}{u.id === me ? ' · tú' : ''}</b>
                    <span>{u.email}</span>
                  </>
                )}
              </div>
              <div className="user-meta">
                {editId === u.id ? (
                  <>
                    <button className="btn btn-mini btn-primary" disabled={busy} onClick={() => saveName(u.id)}>
                      Guardar
                    </button>
                    <button className="btn btn-mini" disabled={busy} onClick={() => setEditId('')}>
                      Cancelar
                    </button>
                  </>
                ) : (
                  <button className="btn btn-mini" disabled={busy} aria-label={'Renombrar a ' + (u.display || u.email)} onClick={() => { setEditId(u.id); setEditName(u.display || ''); }}>
                    Renombrar
                  </button>
                )}
                <select
                  className="input u-w140"
                  aria-label={'Rol de ' + (u.display || u.email)}
                  value={u.role}
                  disabled={busy || mine}
                  onChange={(e) => changeRole(u.id, (e.target as HTMLSelectElement).value, ROLES[(e.target as HTMLSelectElement).value]?.label || (e.target as HTMLSelectElement).value)}
                >
                  {Object.keys(ROLES).map((r: string) => (
                    <option key={r} value={r}>
                      {ROLES[r].label}
                    </option>
                  ))}
                </select>
                <button className="btn btn-mini" disabled={busy || mine} onClick={() => changeActive(u.id, !u.active, u.display || u.email)}>
                  {u.active ? 'Desactivar' : 'Activar'}
                </button>
                {!mine ? (
                  <button className="btn btn-mini btn-danger" disabled={busy} onClick={() => remove(u.id)}>
                    Eliminar
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
