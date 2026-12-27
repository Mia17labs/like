import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION, versionLabel } from '../version';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

describe('versionado comercial (tripwire)', () => {
  it('conserva el monograma original en la marca compartida', () => {
    const dir = join(root, 'public/assets/branding');
    const logo = readFileSync(join(dir, 'mialike.svg'), 'utf8');
    expect(logo).toContain(readFileSync(join(dir, 'logo3-256.png')).toString('base64'));
  });
  it('mantiene los controles y la guía sin emojis decorativos', () => {
    const domains = join(root, 'src/domains');
    for (const file of readdirSync(domains, { recursive: true, encoding: 'utf8' })) {
      if (!file.endsWith('.tsx') || file.includes('__tests__')) continue;
      expect(readFileSync(join(domains, file), 'utf8'), file).not.toMatch(/[\p{Emoji_Presentation}\uFE0F]/u);
    }
  });
  it('mantiene el fondo de Mia17 en la app y el manifiesto y el azul en los controles', () => {
    const css = readFileSync(join(root, 'public/styles.css'), 'utf8');
    const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8'));
    expect(manifest.background_color).toBe('#030405');
    expect(css).toContain('--bg:' + manifest.background_color);
    expect(css).toContain('--aqua:#3d9bff');
    const controls = readFileSync(join(root, 'public/css/controls.css'), 'utf8');
    expect(controls).toMatch(/\.btn-primary\s*\{background:var\(--action-blue\);[^}]*color:#fff/);
    for (const token of ['action-blue', 'action-hover']) {
      const hex = css.match(new RegExp(`--${token}:#([a-f0-9]{6});`, 'i'))?.[1] ?? '';
      const [r, g, b] = [0, 2, 4].map(i => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
      });
      expect(b).toBeGreaterThan(g);
      expect(1.05 / (.2126 * r + .7152 * g + .0722 * b + .05)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('mantiene los iconos de navegación sin placas, sombras ni degradados', () => {
    const dir = join(root, 'public/assets/icons/line');
    const icons = readdirSync(dir).filter(name => name.endsWith('.svg'));
    expect(icons).toEqual(expect.arrayContaining(['megaphone.svg', 'eye.svg', 'bubbleheart.svg']));
    for (const name of icons) {
      const svg = readFileSync(join(dir, name), 'utf8');
      expect(svg).toContain('fill="none"');
      expect(svg).not.toMatch(/gradient|filter|url\(|<image/i);
    }
  });
  it('APP_VERSION con formato 0.MINOR.PATCH y etiqueta MiaLike', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d\d$/);
    expect(versionLabel()).toBe('MiaLike v' + APP_VERSION);
    
    const pp = parseInt(APP_VERSION.split('.')[2] || '', 10);
    expect(pp >= 0 && pp <= 20).toBe(true);
  });
  it('tail.css lleva ?v=APP_VERSION (sin hard-refresh)', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    expect(html).toContain('css/tail.css?v=' + APP_VERSION);
  });
});
