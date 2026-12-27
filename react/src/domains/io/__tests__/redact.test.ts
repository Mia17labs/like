import { describe, expect, it } from 'vitest';
import { isSecretFieldName, redactConn, redactAws, redactSmm, redactAdmin, redactUsers } from '../redact';
import { redactUrl } from '../../../lib/utils';

describe('isSecretFieldName', () => {
it('detecta claves y deja pasar lo inocuo', () => {

expect(isSecretFieldName('google')).toBe(false);
expect(isSecretFieldName('emailUrl')).toBe(false);
expect(isSecretFieldName('tgBotToken')).toBe(true);
expect(isSecretFieldName('city')).toBe(false);
expect(isSecretFieldName('')).toBe(false);
  });
});

describe('redactConn', () => {
it('vacía known + secret-like, conserva el resto sin mutar el original', () => {
    const conn = { google: 'K', puterEnabled: true, custom: 'x', emailUrl: 'https://hook' };
    const r = redactConn(conn);
expect(r.google).toBe('');
expect(r.emailUrl).toBe('');
expect(r.puterEnabled).toBe(true);

expect(r.custom).toBe('');
expect(conn.google).toBe('K');
  });

it('cubre orcarouter/opencodego/opencodezen/foursquare/yelp/tripadvisor/brandfetch', () => {
    const r = redactConn({
orcarouter: 'a',
opencodego: 'g',
opencodezen: 'b',
foursquare: 'c',
yelp: 'd',
tripadvisor: 'e',
brandfetch: 'f',
pollinationsEnabled: true,
    });
expect([r.orcarouter, r.opencodego, r.opencodezen, r.foursquare, r.yelp, r.tripadvisor, r.brandfetch]).toEqual(['', '', '', '', '', '', '']);
expect(r.pollinationsEnabled).toBe(true);
  });
});

describe('redactAws', () => {
it('vacía las tres credenciales', () => {
expect(redactAws({ accessKey: 'A', secretKey: 'S', sessionToken: 'T', region: 'eu' })).toEqual({
accessKey: '',
secretKey: '',
sessionToken: '',
region: 'eu',
    });
  });
});

describe('redactSmm', () => {
it('redacta clave y providers anidados', () => {
    const r = redactSmm({ key: 'K', url: 'u', providers: [{ name: 'p', apiKey: 'K2' }] });
expect(r.key).toBe('');
expect(r.url).toBe('u');
expect(r.providers[0].apiKey).toBe('');
expect(r.providers[0].name).toBe('p');
  });
});

describe('redactAdmin', () => {
it('vacía globalKeys (menos notes) y userKeys', () => {
    const r = redactAdmin({ globalKeys: { googlePlaces: 'K', notes: 'n' }, userKeys: { a: 1 } });
expect(r.globalKeys.googlePlaces).toBe('');
expect(r.globalKeys.notes).toBe('n');
expect(r.userKeys).toEqual({});
  });
});

describe('redactUsers', () => {
it('borra campos secreto-like por usuario, no-array → []', () => {
expect(redactUsers(null)).toEqual([]);
    const r = redactUsers([{ id: 'a', name: 'N', pass: 'P' }]);
expect(r[0].id).toBe('a');
expect('pass' in r[0]).toBe(false);
  });
});

describe('redactUrl', () => {
it('tapa api_key/token y conserva el resto depurable', () => {
expect(redactUrl('https://api.hunter.io/v2/domain-search?domain=x.com&limit=10&api_key=SECRETO')).toBe(
'https://api.hunter.io/v2/domain-search?domain=x.com&limit=10&api_key=…',
    );
expect(redactUrl('https://h/?access_token=abc&domain=y')).toBe('https://h/?access_token=…&domain=y');
expect(redactUrl('https://h/?domain=y&limit=1')).toBe('https://h/?domain=y&limit=1');
expect(redactUrl('https://h/sin-query')).toBe('https://h/sin-query');
expect(redactUrl('')).toBe('');
  });
});
