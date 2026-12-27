export function validateSnapshot(value: unknown): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Backup inválido: se esperaba un objeto');
  const d = value as Record<string, unknown>;
  if (typeof d.schemaVersion === 'number' && d.schemaVersion > 9) throw new Error('Versión de backup no soportada');
  const arrays = ['biz', 'prospectos', 'users', 'tasks', 'inbox', 'outbox', 'pipeApprovals', 'teamChat', 'campaigns', 'customCities', 'pack', 'clfResults'];
  const objects = ['term', 'chat', 'radar', 'smm', 'smspool', 'conn', 'aws', 'admin', 'taller', 'prefs', 'bots', 'cal', 'scanners', 'auto', 'serv', 'voice', 'auth', 'apps', 'aiKeys', 'w', 'routing', 'webSkill', 'webMulti', 'ui', 'mpickPrefs', 'goal', 'hubCache', 'geminiQuota', 'mistralQuota', 'userNotes', 'score'];
  for (const key of arrays) if (d[key] != null && !Array.isArray(d[key])) throw new Error('Campo inválido: ' + key);
  for (const key of objects) if (d[key] != null && (typeof d[key] !== 'object' || Array.isArray(d[key]))) throw new Error('Campo inválido: ' + key);
  const paths = ['term.msgs', 'term.chats', 'term.artifacts', 'term.skills', 'chat.learning.entries', 'smspool.orders', 'smm.providers', 'bots.list', 'cal.events', 'scanners.results', 'taller.hist', 'radar.lastAdded', 'radar.recentZones', 'webSkill.ids', 'webMulti.models'];
  for (const path of paths) {
    let v: unknown = d;
    for (const part of path.split('.')) v = v && typeof v === 'object' ? (v as Record<string, unknown>)[part] : undefined;
    if (v != null && !Array.isArray(v)) throw new Error('Campo inválido: ' + path);
  }
  for (const key of ['biz', 'prospectos', 'users', 'tasks', 'inbox', 'outbox', 'pipeApprovals', 'campaigns', 'teamChat', 'clfResults']) {
    if (Array.isArray(d[key]) && d[key].some((v: unknown) => !v || typeof v !== 'object' || Array.isArray(v))) throw new Error('Fila inválida: ' + key);
  }
  
  const scanCache = (d.scanners as Record<string, unknown> | undefined)?.cache;
  if (scanCache != null && (typeof scanCache !== 'object' || Array.isArray(scanCache))) throw new Error('Campo inválido: scanners.cache');
  if (scanCache && typeof scanCache === 'object' && Object.entries(scanCache).some(([k, v]) => !/^[\w.-]{1,40}$/.test(k) || !Array.isArray(v) || (v as unknown[]).some((row) => !row || typeof row !== 'object'))) throw new Error('Campo inválido: scanners.cache');
  for (const key of ['term.msgs', 'term.chats', 'term.artifacts', 'cal.events', 'bots.list', 'smm.providers', 'smspool.orders', 'scanners.results']) {
    const [parent, child] = key.split('.');
    const rows = (d[parent] as Record<string, unknown> | undefined)?.[child];
    if (Array.isArray(rows) && rows.some((row: unknown) => !row || typeof row !== 'object' || Array.isArray(row))) throw new Error('Fila inválida: ' + key);
  }
  const msgs = (d.term as { msgs?: Array<{ files?: unknown }> } | undefined)?.msgs;
  if (Array.isArray(msgs) && msgs.some((msg) => msg.files != null && (!Array.isArray(msg.files) || msg.files.some((file: unknown) => !file || typeof file !== 'object')))) throw new Error('Adjuntos inválidos');
  function walk(v: unknown, depth = 0): void {
    if (depth > 100) throw new Error('Backup demasiado anidado');
    if (!v || typeof v !== 'object') return;
    for (const [key, child] of Object.entries(v)) {
      
      if (['__proto__', 'constructor'].includes(key)) throw new Error('Propiedad insegura en backup');
walk(child, depth + 1);
    }
  }
walk(d);
}
