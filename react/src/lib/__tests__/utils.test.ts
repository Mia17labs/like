import { describe, expect, it } from 'vitest';
import { errText, netErr, promiseTimeout } from '../utils';

const later = (ms: number, v?: any) =>
  new Promise((res) => setTimeout(() => res(v ?? 'ok'), ms));

describe('promiseTimeout', () => {
it('resuelve si la promesa llega a tiempo (1:1)', async () => {
    await expect(promiseTimeout(later(5, 'v'), 500, 'T')).resolves.toBe('v');
  });
it('rechaza con timeout si cuelga (1:1)', async () => {
    const t0 = Date.now();
    await expect(promiseTimeout(new Promise(() => {}), 60, 'Puter')).rejects.toThrow('Puter');
expect(Date.now() - t0).toBeLessThan(2000);
  });
});

describe('errText', () => {
it('nunca devuelve [object Object] con rechazos objeto', () => {
    expect(errText({ error: 'auth-required' })).toBe('{"error":"auth-required"}');
    expect(errText({})).toBe('Error');
    expect(errText(new Error('boom'))).toBe('boom');
    expect(errText('falla')).toBe('falla');
    expect(errText(undefined, 'FB')).toBe('FB');
  });
  it('netErr no produce [object Object] con rechazos objeto', () => {
    const out = netErr({ error: { code: 'auth_canceled', message: 'Authentication canceled' } });
expect(out).not.toContain('[object Object]');
expect(out).toContain('auth_canceled');
expect(netErr(new Error('boom'))).toBe('boom');
  });
it('netErr google-blocked sugiere Servidor', () => {
    const out = netErr(new Error('Requests to this API generativelanguage.googleapis.com method google.ai.generativelanguage.v1beta.GenerateContent are blocked.'), 'Google');
expect(out).toContain('Servidor');
expect(out).toContain('Google Cloud');
expect(netErr(new Error('Failed to fetch'), 'Google')).toContain('Bloqueo de red');
  });
});
