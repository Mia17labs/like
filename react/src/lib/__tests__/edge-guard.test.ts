import { describe, expect, it } from 'vitest';

import { badPath, privateHost, redactSecret, stripCtl } from '../../../../supabase/functions/ai-chat/guard';

describe('privateHost', () => {
  it('bloquea loopback/RFC1918/APIPA/multicast/0.0.0.0', () => {
    for (const h of ['localhost', '127.0.0.1', '10.0.0.5', '172.16.9.9', '172.31.255.1', '192.168.1.1', '169.254.169.254', '0.0.0.0', '224.0.0.1', 'metadata.google.internal', 'x.local', 'x.internal', 'server1']) {
      expect(privateHost(h), h).toBe(true);
    }
    expect(privateHost('172.15.0.1')).toBe(false);
    expect(privateHost('172.32.0.1')).toBe(false);
  });
  it('bloquea IPv6 peligrosas y mapeadas', () => {
    for (const h of ['::', '::1', 'fe80::1', 'fec0::1', 'fc00::1', 'fd00::1', 'ff02::1', '::ffff:127.0.0.1', '::ffff:10.1.2.3']) {
      expect(privateHost(h), h).toBe(true);
    }
  });
  it('bloquea IPv6 con corchetes, expandidas e intranet', () => {
    for (const h of ['[::1]', '[::]', '[fc00::1]', '[fe80::1]', '[ff02::1]', '0:0:0:0:0:0:0:0', '0:0:0:0:0:0:0:1', 'srv.lan', 'srv.home', 'srv.corp', 'metadata.goog']) {
      expect(privateHost(h), h).toBe(true);
    }
    expect(privateHost('[2606:4700:4700::1111]')).toBe(false);
  });
  it('bloquea IP ofuscadas (hex/octal/decimal)', () => {
    expect(privateHost('0x7f.0.0.1')).toBe(true);
    expect(privateHost('0177.0.0.1')).toBe(true);
    expect(privateHost('2130706433')).toBe(true);
    expect(privateHost('0xC0.0xA8.0x1.0x1')).toBe(true);
  });
  it('permite hosts públicos reales', () => {
    for (const h of ['api.openai.com', 'webhook.site', 'maps.googleapis.com', '8.8.8.8', '1.1.1.1']) {
      expect(privateHost(h), h).toBe(false);
    }
  });
});

describe('badPath/stripCtl/redact', () => {
  it('detecta traversal directo y encoded', () => {
    expect(badPath('/..')).toBe(true);
    expect(badPath('/a/../../b')).toBe(true);
    expect(badPath('/%2e%2e/x')).toBe(true);
    expect(badPath('/%252e%252e/x')).toBe(true);
    expect(badPath('/%2f..%2f')).toBe(true);
    expect(badPath('/a\\b')).toBe(true);
    expect(badPath('/api/v1/models')).toBe(false);
    expect(badPath('/v1/places:searchNearby')).toBe(false);
  });
  it('stripCtl quita CRLF y recorta', () => {
    expect(stripCtl('a\r\nb', 99)).toBe('a  b');
    expect(stripCtl('abcdef', 3)).toBe('abc');
  });
  it('redactSecret borra la key del error', () => {
    expect(redactSecret('ups sk-or-v1-12345 mal', 'sk-or-v1-12345')).toBe('ups [KEY] mal');
    expect(redactSecret('ok', 'sk-or-v1-12345')).toBe('ok');
  });
});
