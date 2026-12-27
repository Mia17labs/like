const open = new Set<string>();

export function setAppInert(gate: 'login' | 'hub', on: boolean): void {
  if (on) open.add(gate);
  else open.delete(gate);
  if (typeof document === 'undefined') return;
  const app = document.querySelector('.app');
  if (app) app.toggleAttribute('inert', open.size > 0);
}
