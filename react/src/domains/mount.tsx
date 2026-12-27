import { rnd as _rnd } from '../lib/dom';

export function addRadarBlip(name?: string): void {
  const blips = typeof document !== 'undefined' ? document.getElementById('radarBlips') : null;
  if (!blips) return;
  const d = document.createElement('div');
d.className = 'blip';
  if (name) {
d.title = 'Detectado: ' + String(name);
d.setAttribute('aria-label', 'Detectado: ' + String(name));
  }
  const rnd = _rnd;
d.style.left = rnd(16, 84) + '%';
d.style.top = rnd(16, 84) + '%';
blips.appendChild(d);
setTimeout(() => d.remove(), 1900);
}
