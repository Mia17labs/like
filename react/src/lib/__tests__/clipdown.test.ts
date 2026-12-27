// @vitest-environment happy-dom
import { describe, expect, it, vi, afterEach } from 'vitest';
import { copyText, downloadBlob } from '../dom';

describe('copyText/downloadBlob (O5B: únicos)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it('vacío rechaza', async () => {
    await expect(copyText('')).rejects.toThrow();
    await expect(copyText(null)).rejects.toThrow();
  });
  it('usa clipboard cuando existe', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await expect(copyText('hola')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hola');
  });
  it('cae a execCommand si clipboard falla', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => { throw new Error('no'); } } });
    const ta = { value: '', select: vi.fn(), remove: vi.fn(), setAttribute: vi.fn(), style: {} as CSSStyleDeclaration };
    vi.spyOn(document, 'createElement').mockReturnValue(ta as unknown as HTMLElement);
    Object.defineProperty(document, 'execCommand', { value: () => true, configurable: true });
    const append = vi.spyOn(document.body, 'appendChild').mockImplementation(((el: Element) => el) as typeof document.body.appendChild);
    await expect(copyText('hola')).resolves.toBe(true);
    expect(ta.value).toBe('hola');
    expect(append).toHaveBeenCalled();
    expect(ta.remove).toHaveBeenCalled();
  });
  it('rechaza si todo falla', async () => {
    vi.stubGlobal('navigator', {});
    Object.defineProperty(document, 'execCommand', { value: () => false, configurable: true });
    await expect(copyText('hola')).rejects.toThrow();
  });
  it('downloadBlob crea anchor con append y lo retira', () => {
    vi.useFakeTimers();
    try {
      const urls: string[] = [];
      const revoked: string[] = [];
      vi.stubGlobal('URL', { createObjectURL: () => { urls.push('blob:x'); return 'blob:x'; }, revokeObjectURL: (u: string) => { revoked.push(u); } });
      const a = document.createElement('a');
      const appended: Element[] = [];
      vi.spyOn(document.body, 'appendChild').mockImplementation(((el: Element) => { appended.push(el); return el; }) as typeof document.body.appendChild);
      const clicked: string[] = [];
      a.click = () => { clicked.push(a.href); };
      vi.spyOn(document, 'createElement').mockReturnValue(a);
      downloadBlob('f.txt', ['abc'], 'text/plain');
      expect(a.download).toBe('f.txt');
      expect(appended).toContain(a);
      expect(clicked).toEqual(['blob:x']);
      vi.advanceTimersByTime(4000);
      expect(revoked).toEqual(['blob:x']);
    } finally {
      vi.useRealTimers();
    }
  });
});
