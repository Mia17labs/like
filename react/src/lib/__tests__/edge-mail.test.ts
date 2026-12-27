import { describe, expect, it } from 'vitest';

import {
  base64ToBytes,
  binaryToBytes,
  buildMessage,
  bytesToBinary,
  decodeBase64,
  decodeBody,
  decodeEncodedWords,
  decodeHeader,
  decodeQuotedPrintable,
  dotStuff,
  dotUnstuff,
  encodeBodyPart,
  encodeHeaderText,
  encodeQuotedPrintable,
  extractText,
  formatAddress,
  formatMailDate,
  htmlToText,
  imapDate,
  isEmail,
  makeSnippet,
  parseAddress,
  parseAddressList,
  parseContentType,
  parseHeaders,
  parseImapFetch,
  parseImapSearch,
  parseMail,
  parseMailDate,
  splitAddressList,
  splitMessage,
  wrapBase64,
} from '../../../../supabase/functions/ai-proxy/mime';

const enc = new TextEncoder();
const bin = (s: string): string => bytesToBinary(enc.encode(s));
const b64 = (s: string): string => btoa(bytesToBinary(enc.encode(s)));

describe('RFC 2047', () => {
  it('decodifica UTF-8 en B', () => {
    expect(decodeEncodedWords('=?UTF-8?B?UmV1bmnDs24gZGUgY2Fmw6k=?=')).toBe('Reunión de café');
  });
  it('decodifica ISO-8859-1 en Q (con _ como espacio)', () => {
    expect(decodeEncodedWords('=?ISO-8859-1?Q?Caf=E9_ol=E9?=')).toBe('Café olé');
    expect(decodeEncodedWords('=?iso-8859-1?q?Se=F1or?=')).toBe('Señor');
  });
  it('mezcla texto plano y palabras de distinto charset', () => {
    expect(decodeEncodedWords('Re: =?UTF-8?Q?Hola_=C3=B1and=C3=BA?= mundo =?ISO-8859-1?Q?=E1?=')).toBe('Re: Hola ñandú mundo á');
  });
  it('une palabras contiguas aunque partan un carácter multibyte', () => {
    expect(decodeEncodedWords('=?UTF-8?Q?=C3?= =?UTF-8?Q?=B1?=')).toBe('ñ');
    expect(decodeEncodedWords('=?UTF-8?B?w7E=?=\r\n =?UTF-8?B?w7E=?=')).toBe('ññ');
  });
  it('tolera charset desconocido y basura sin lanzar', () => {
    expect(decodeEncodedWords('=?x-nope?Q?caf=E9?=')).toBe('café');
    expect(decodeEncodedWords('=?UTF-8?B?***?=')).toBe('');
    expect(decodeEncodedWords('sin nada')).toBe('sin nada');
  });
  it('decodeHeader repara UTF-8 crudo en cadena binaria', () => {
    expect(decodeHeader(bin('Asunto: ñandú'))).toBe('Asunto: ñandú');
    expect(decodeHeader('=?UTF-8?B?w7E=?=')).toBe('ñ');
  });
});

describe('cabeceras y direcciones', () => {
  it('desdobla cabeceras y gana la primera repetida', () => {
    const h = parseHeaders('Subject: Hola\r\n mundo\r\n\tcruel\r\nFrom: a@b.com\r\nSubject: otro\r\nX-Raro sin dos puntos\r\n');
    expect(h.subject).toBe('Hola mundo cruel');
    expect(h.from).toBe('a@b.com');
    expect(h['x-raro sin dos puntos']).toBeUndefined();
  });
  it('splitMessage corta en la primera línea en blanco', () => {
    expect(splitMessage('A: 1\r\nB: 2\r\n\r\ncuerpo\r\n\r\nmás')).toEqual({ header: 'A: 1\r\nB: 2', body: 'cuerpo\r\n\r\nmás' });
    expect(splitMessage('\ncuerpo')).toEqual({ header: '', body: 'cuerpo' });
    expect(splitMessage('A: 1')).toEqual({ header: 'A: 1', body: '' });
  });
  it('parsea Content-Type con comillas', () => {
    const ct = parseContentType('Multipart/Alternative; boundary="a;b=c"; charset=UTF-8');
    expect(ct.type).toBe('multipart/alternative');
    expect(ct.params.boundary).toBe('a;b=c');
    expect(ct.params.charset).toBe('UTF-8');
    expect(parseContentType('').type).toBe('text/plain');
  });
  it('parsea "Nombre" <a@b>, Nombre <a@b>, a@b y a@b (Nombre)', () => {
    expect(parseAddress('"Pérez, Juan" <JP@Example.com>')).toEqual({ name: 'Pérez, Juan', address: 'jp@example.com' });
    expect(parseAddress('Ana López <ana@x.es>')).toEqual({ name: 'Ana López', address: 'ana@x.es' });
    expect(parseAddress('  Bare@Host.COM ')).toEqual({ name: '', address: 'bare@host.com' });
    expect(parseAddress('a@b.io (Equipo Ventas)')).toEqual({ name: 'Equipo Ventas', address: 'a@b.io' });
    expect(parseAddress('<solo@dir.com>')).toEqual({ name: '', address: 'solo@dir.com' });
    expect(parseAddress('undisclosed-recipients:;')).toEqual({ name: '', address: '' });
  });
  it('decodifica el nombre codificado y el UTF-8 crudo', () => {
    expect(parseAddress('=?UTF-8?B?Sm9zw6kgTnXDsWV6?= <jose@x.com>')).toEqual({ name: 'José Nuñez', address: 'jose@x.com' });
    expect(parseAddress(bin('"Ñandú" <n@x.com>')).name).toBe('Ñandú');
  });
  it('divide listas respetando comillas y ángulos', () => {
    expect(splitAddressList('"A, B" <a@x.com>, c@y.com , D <d@z.com>')).toEqual(['"A, B" <a@x.com>', 'c@y.com', 'D <d@z.com>']);
    expect(parseAddressList('"A, B" <a@x.com>, c@y.com').map((a) => a.address)).toEqual(['a@x.com', 'c@y.com']);
  });
  it('isEmail acepta lo sensato y rechaza inyección/UTF-8', () => {
    for (const ok of ['a@b.co', 'nombre.apellido+tag@sub.dominio.es']) expect(isEmail(ok), ok).toBe(true);
    for (const bad of ['a@b', 'a b@c.com', 'a@b.com\r\nBcc: x@y.com', 'ñ@b.com', 'a@@b.com', '<a@b.com>', 'a..b@c.com', '', 'a@b.com,c@d.com']) expect(isEmail(bad), bad).toBe(false);
    expect(isEmail('a'.repeat(250) + '@b.com')).toBe(false);
  });
});

describe('cuerpos', () => {
  it('QP: saltos blandos, =XX y espacios finales', () => {
    expect(decodeQuotedPrintable('Hola =\r\nmundo =C3=B1and=C3=BA\r\nlinea   \r\nfin=3D1')).toBe('Hola mundo ñandú\nlinea\nfin=1');
    expect(decodeQuotedPrintable('caf=E9', 'iso-8859-1')).toBe('café');
    expect(decodeQuotedPrintable('a=ZZb')).toBe('a=ZZb');
  });
  it('base64: líneas partidas, UTF-8 y truncado', () => {
    expect(decodeBase64('SG9sYSBt\r\ndW5kbw==', 'utf-8')).toBe('Hola mundo');
    expect(decodeBase64(b64('niño café'))).toBe('niño café');
    expect(decodeBase64(b64('Hola mundo').slice(0, -3))).toMatch(/^Hola mun/);
    expect(base64ToBytes('!!!').length).toBe(0);
  });
  it('decodeBody respeta CTE y charset (8bit en latin1)', () => {
    expect(decodeBody('caf\xe9', '8bit', 'iso-8859-1')).toBe('café');
    expect(decodeBody(bin('café'), '7bit', 'utf-8')).toBe('café');
    expect(decodeBody('SG9sYQ==', 'BASE64', 'utf-8')).toBe('Hola');
  });
  it('multipart/mixed con alternative anidado elige text/plain y salta adjuntos', () => {
    const body = [
      'preámbulo ignorado',
      '--MIX',
      'Content-Type: multipart/alternative; boundary="ALT"',
      '',
      '--ALT',
      'Content-Type: text/html; charset=UTF-8',
      '',
      '<p>Versión <b>html</b></p>',
      '--ALT',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: quoted-printable',
      '',
      'Versi=C3=B3n texto',
      '--ALT--',
      '--MIX',
      'Content-Type: text/plain; name=nota.txt',
      'Content-Disposition: attachment; filename=nota.txt',
      '',
      'ADJUNTO',
      '--MIX--',
      '',
    ].join('\r\n');
    const h = parseHeaders('Content-Type: multipart/mixed; boundary=MIX\r\n');
    expect(extractText(h, body)).toBe('Versión texto');
  });
  it('solo HTML → texto sin etiquetas, scripts ni estilos y con entidades', () => {
    const html = '<html><head><style>p{color:red}</style></head><body><script>x()</script><p>Hola&nbsp;<b>Mar&iacute;a</b> &amp; Co &#241; &#x20AC;</p><div>Línea 2<br>Línea 3</div></body></html>';
    const h = parseHeaders('Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: 7bit');
    const t = extractText(h, bin(html));
    expect(t).toBe('Hola María & Co ñ €\nLínea 2\nLínea 3');
    expect(htmlToText('<p>trunc <b>ado <a href="x')).toBe('trunc ado');
    expect(htmlToText('texto<script>alert(1)')).toBe('texto');
  });
  it('multipart truncado (sin boundary de cierre) sigue dando texto', () => {
    const body = ['--B', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64('Hola mundo, esto se corta').slice(0, 24)].join('\r\n');
    const h = parseHeaders('Content-Type: multipart/alternative; boundary=B');
    expect(extractText(h, body)).toMatch(/^Hola mundo/);
  });
  it('charset ISO-8859-1 en cuerpo QP y cabecera ausente (=text/plain)', () => {
    const h = parseHeaders('Content-Type: text/plain; charset=ISO-8859-1\r\nContent-Transfer-Encoding: quoted-printable');
    expect(extractText(h, 'Se=F1or Garc=EDa')).toBe('Señor García');
    expect(extractText({}, 'sin cabeceras')).toBe('sin cabeceras');
  });
  it('parseMail resume un mensaje completo', () => {
    const header = 'From: =?UTF-8?B?Sm9zw6k=?= <Jose@Example.com>\r\nTo: "Yo" <yo@x.com>, otro@y.com\r\nSubject: =?UTF-8?Q?Presupuesto_=F0=9F=93=84?=\r\nDate: Tue, 3 Jan 2023 10:00:00 +0100 (CET)\r\nMessage-ID: <abc@example.com>\r\nIn-Reply-To: <prev@x.com>\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n';
    const p = parseMail(header, wrap(b64('Hola\n\n\n\nQué tal   estás')));
    expect(p).toMatchObject({ from: 'jose@example.com', fromName: 'José', to: 'yo@x.com, otro@y.com', subject: 'Presupuesto 📄', messageId: '<abc@example.com>', inReplyTo: '<prev@x.com>', date: Date.UTC(2023, 0, 3, 9, 0, 0) });
    expect(p.text).toBe('Hola\n\nQué tal   estás');
    expect(p.snippet).toBe('Hola Qué tal estás');
    expect(makeSnippet('x '.repeat(200)).length).toBe(180);
    expect(parseMail('From: a@b.com\r\n', 'x', '15-Nov-2022 12:45:26 +0100').date).toBe(Date.UTC(2022, 10, 15, 11, 45, 26));
  });
});

function wrap(s: string): string {
  return wrapBase64(s);
}

describe('salida', () => {
  it('asunto ASCII queda igual y no admite inyección de cabeceras', () => {
    expect(encodeHeaderText('Hola mundo')).toBe('Hola mundo');
    expect(encodeHeaderText('Hola\r\nBcc: x@y.com')).toBe('Hola Bcc: x@y.com');
  });
  it('asunto no ASCII: ida y vuelta con palabras ≤ 75 caracteres', () => {
    const subject = 'Propuesta de diseño web para «Café Ñandú» — ¡oferta especial de verano 2026! 😀 日本語のテキスト';
    const e = encodeHeaderText(subject);
    for (const part of e.split('\r\n ')) expect(part.length, part).toBeLessThanOrEqual(75);
    expect(e.split('\r\n ').length).toBeGreaterThan(1);
    expect(decodeHeader(parseHeaders('Subject: ' + e).subject)).toBe(subject);
  });
  it('formatAddress cita ASCII y codifica no ASCII', () => {
    expect(formatAddress('', 'a@b.com')).toBe('a@b.com');
    expect(formatAddress('Ana "La Jefa"', 'a@b.com')).toBe('"Ana \\"La Jefa\\"" <a@b.com>');
    const f = formatAddress('José Núñez', 'j@b.com');
    expect(f).toMatch(/^=\?UTF-8\?B\?.+\?= <j@b\.com>$/);
    expect(parseAddress(f)).toEqual({ name: 'José Núñez', address: 'j@b.com' });
  });
  it('QP de salida: líneas ≤ 76, sin partir =XX y ida y vuelta', () => {
    const text = 'Línea larga con acentos áéíóú ñ ' + 'palabra '.repeat(40) + '\nsegunda = línea con espacio al final \n.punto inicial\n\nfin';
    const q = encodeQuotedPrintable(text);
    for (const l of q.split('\r\n')) {
      expect(l.length).toBeLessThanOrEqual(76);
      expect(l.replace(/=$/, '')).not.toMatch(/=[0-9A-F]?$/);
    }
    expect(decodeQuotedPrintable(q)).toBe(text);
  });
  it('encodeBodyPart elige base64 con 76 columnas cuando casi todo es no ASCII', () => {
    const jp = encodeBodyPart('日本語のテキスト'.repeat(30));
    expect(jp.cte).toBe('base64');
    for (const l of jp.body.split('\r\n')) expect(l.length).toBeLessThanOrEqual(76);
    expect(decodeBase64(jp.body)).toBe('日本語のテキスト'.repeat(30).replace(/\n/g, '\r\n'));
    expect(encodeBodyPart('Hola mundo').cte).toBe('quoted-printable');
  });
  it('wrapBase64 parte a 76 columnas', () => {
    const w = wrapBase64('A'.repeat(200));
    expect(w.split('\r\n').map((l) => l.length)).toEqual([76, 76, 48]);
  });
  it('dot-stuffing: duplica el punto inicial, normaliza CRLF y cierra con CRLF', () => {
    expect(dotStuff('a\n.b\n..c\n.')).toBe('a\r\n..b\r\n...c\r\n..\r\n');
    expect(dotStuff('.\r\nx')).toBe('..\r\nx\r\n');
    expect(dotStuff('ok\r\n')).toBe('ok\r\n');
  });
  it('POP3: quita byte-stuffing y terminador', () => {
    expect(dotUnstuff('Subject: x\r\n\r\n..punto\r\n...tres\r\ntexto\r\n.\r\n')).toBe('Subject: x\r\n\r\n.punto\r\n..tres\r\ntexto');
    expect(dotUnstuff('.\r\n')).toBe('');
  });
  it('buildMessage texto + html: cabeceras, MIME y ida y vuelta por el parser', () => {
    const raw = buildMessage({
      from: 'ventas@miempresa.es',
      fromName: 'Agente · MiaLike',
      to: 'cliente@dominio.com',
      subject: 'Prototipo web gratuito para Cliente ñ',
      text: 'Hola Cliente,\n.Punto al inicio\nUn saludo — Agente',
      html: '<p>Hola <b>Cliente</b>,</p><p>Un saludo — Agente</p>',
      replyTo: 'respuestas@miempresa.es',
      messageId: '<abc123@miempresa.es>',
      dateMs: Date.UTC(2026, 9, 22, 8, 30, 0),
      boundary: 'mialike_bound',
    });
    expect(raw).not.toMatch(/[^\r]\n/);
    expect(raw.startsWith('Date: Thu, 22 Oct 2026 08:30:00 +0000\r\n')).toBe(true);
    const sp = splitMessage(raw);
    const h = parseHeaders(sp.header);
    expect(h['mime-version']).toBe('1.0');
    expect(h['message-id']).toBe('<abc123@miempresa.es>');
    expect(h['reply-to']).toBe('respuestas@miempresa.es');
    expect(parseAddress(h.from)).toEqual({ name: 'Agente · MiaLike', address: 'ventas@miempresa.es' });
    expect(decodeHeader(h.subject)).toBe('Prototipo web gratuito para Cliente ñ');
    expect(parseContentType(h['content-type']).params.boundary).toBe('mialike_bound');
    expect(extractText(h, sp.body)).toBe('Hola Cliente,\n.Punto al inicio\nUn saludo — Agente');
    expect(sp.body).toContain('Content-Type: text/html; charset=UTF-8');
    expect(sp.body.trimEnd().endsWith('--mialike_bound--')).toBe(true);
  });
  it('buildMessage solo texto es single-part y html-only del emisor no se cuela', () => {
    const raw = buildMessage({ from: 'a@b.com', to: 'c@d.com', subject: 'Hola', text: 'cuerpo', messageId: '<x@b.com>', dateMs: 0, boundary: 'zz' });
    const sp = splitMessage(raw);
    const h = parseHeaders(sp.header);
    expect(h['content-type']).toBe('text/plain; charset=UTF-8');
    expect(h['content-transfer-encoding']).toBe('quoted-printable');
    expect(h.from).toBe('a@b.com');
    expect(extractText(h, sp.body)).toBe('cuerpo');
  });
});

describe('fechas', () => {
  it('RFC 5322 con offset, comentario y día de la semana opcional', () => {
    expect(parseMailDate('Tue, 15 Nov 2022 12:45:26 +0100')).toBe(Date.UTC(2022, 10, 15, 11, 45, 26));
    expect(parseMailDate('15 Nov 2022 12:45 -0500')).toBe(Date.UTC(2022, 10, 15, 17, 45, 0));
    expect(parseMailDate('Mon, 1 Jan 2024 00:00:00 GMT (UTC)')).toBe(Date.UTC(2024, 0, 1));
    expect(parseMailDate('Fri, 3 Mar 23 10:00:00 EST')).toBe(Date.UTC(2023, 2, 3, 15, 0, 0));
  });
  it('INTERNALDATE de IMAP y ISO como respaldo', () => {
    expect(parseMailDate('15-Nov-2022 12:45:26 +0100')).toBe(Date.UTC(2022, 10, 15, 11, 45, 26));
    expect(parseMailDate('2022-11-15T11:45:26Z')).toBe(Date.UTC(2022, 10, 15, 11, 45, 26));
  });
  it('inválida o vacía → 0', () => {
    expect(parseMailDate('')).toBe(0);
    expect(parseMailDate('ayer por la tarde')).toBe(0);
  });
  it('formatMailDate e imapDate (UTC)', () => {
    expect(formatMailDate(Date.UTC(2026, 9, 22, 8, 5, 9))).toBe('Thu, 22 Oct 2026 08:05:09 +0000');
    expect(parseMailDate(formatMailDate(1700000000000))).toBe(1700000000000);
    expect(imapDate(Date.UTC(2026, 0, 5, 23, 59))).toBe('5-Jan-2026');
  });
});

function lit(s: string): Uint8Array {
  const b = enc.encode(s);
  return concatBytes([enc.encode('{' + b.length + '}\r\n'), b]);
}
function concatBytes(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}
function bytes(...parts: Array<string | Uint8Array>): Uint8Array {
  return concatBytes(parts.map((p) => (typeof p === 'string' ? enc.encode(p) : p)));
}

describe('IMAP FETCH con literales', () => {
  const header1 = 'From: =?UTF-8?B?Sm9zw6k=?= <jose@x.com>\r\nSubject: Reunión café ñandú 日本語\r\nDate: Tue, 3 Jan 2023 10:00:00 +0100\r\nMessage-ID: <m1@x.com>\r\n\r\n';
  const text1 = 'Hola ñandú, ¿qué tal? 日本語 😀\r\nA2 OK fingido (no es el tag)\r\n)\r\n* 7 FETCH (UID 999)\r\n';
  const header2 = 'From: b@y.com\r\nSubject: Segundo\r\n\r\n';

  it('cuenta bytes (UTF-8 multibyte) y no interpreta el contenido del literal', () => {
    expect(enc.encode(header1).length).toBeGreaterThan(header1.length);
    const raw = bytes(
      '* 3 EXISTS\r\n',
      '* 1 FETCH (UID 101 INTERNALDATE "15-Nov-2022 12:45:26 +0100" BODY[HEADER.FIELDS (FROM TO SUBJECT DATE MESSAGE-ID IN-REPLY-TO CONTENT-TYPE CONTENT-TRANSFER-ENCODING)] ',
      lit(header1),
      ' BODY[TEXT]<0> ',
      lit(text1),
      ')\r\n',
      '* 2 FETCH (BODY[TEXT]<0> ',
      lit('segundo cuerpo ñ'),
      ' UID 102 BODY[HEADER.FIELDS (FROM SUBJECT)] ',
      lit(header2),
      ' INTERNALDATE "16-Nov-2022 08:00:00 +0000")\r\n',
    );
    const items = parseImapFetch(raw);
    expect(items.map((i) => i.seq)).toEqual([1, 2]);
    expect(items[0].uid).toBe('101');
    expect(items[0].internalDate).toBe('15-Nov-2022 12:45:26 +0100');
    expect(new TextDecoder().decode(items[0].header ?? new Uint8Array())).toBe(header1);
    expect(new TextDecoder().decode(items[0].text ?? new Uint8Array())).toBe(text1);
    expect(items[1].uid).toBe('102');
    expect(items[1].internalDate).toBe('16-Nov-2022 08:00:00 +0000');
    expect(new TextDecoder().decode(items[1].text ?? new Uint8Array())).toBe('segundo cuerpo ñ');
    expect(new TextDecoder().decode(items[1].header ?? new Uint8Array())).toBe(header2);
  });
  it('ida y vuelta completa: literal → parseMail', () => {
    const raw = bytes('* 1 FETCH (UID 5 BODY[HEADER.FIELDS (FROM SUBJECT)] ', lit(header1), ' BODY[TEXT]<0> ', lit(text1), ')\r\n');
    const [it0] = parseImapFetch(raw);
    const p = parseMail(bytesToBinary(it0.header ?? new Uint8Array()), bytesToBinary(it0.text ?? new Uint8Array()), it0.internalDate);
    expect(p.subject).toBe('Reunión café ñandú 日本語');
    expect(p.fromName).toBe('José');
    expect(p.text.startsWith('Hola ñandú, ¿qué tal? 日本語 😀')).toBe(true);
    expect(p.messageId).toBe('<m1@x.com>');
  });
  it('acepta NIL, cadenas entre comillas, listas anidadas y líneas ajenas con literales', () => {
    const raw = bytes(
      '* OK [ALERT] hola\r\n',
      '* LIST (\\HasNoChildren) "/" ',
      lit('Bandeja ñ'),
      '\r\n',
      '* 4 FETCH (FLAGS (\\Seen "x)y") UID 44 BODY[TEXT]<0> NIL BODY[HEADER.FIELDS (FROM)] "From: q@w.com \\"x\\"")\r\n',
      '* SEARCH 1 5 9\r\n',
      '* 5 FETCH (UID 55 BODY[TEXT] ',
      lit(''),
      ')\r\n',
    );
    const items = parseImapFetch(raw);
    expect(items.map((i) => i.uid)).toEqual(['44', '55']);
    expect(items[0].text?.length).toBe(0);
    expect(bytesToBinary(items[0].header ?? new Uint8Array())).toBe('From: q@w.com "x"');
    expect(items[1].text?.length).toBe(0);
    expect(parseImapSearch('* SEARCH 1 5 9\r\na3 OK done\r\n')).toEqual([1, 5, 9]);
    expect(parseImapSearch('* SEARCH\r\n')).toEqual([]);
  });
  it('no se cuelga con respuestas truncadas', () => {
    const full = bytes('* 1 FETCH (UID 1 BODY[TEXT] ', lit('abcdef'), ')\r\n');
    const cut = full.subarray(0, full.length - 6);
    expect(() => parseImapFetch(cut)).not.toThrow();
    expect(parseImapFetch(new Uint8Array(0))).toEqual([]);
  });
});

describe('cadena binaria', () => {
  it('bytesToBinary/binaryToBytes son inversas y soportan buffers grandes', () => {
    const big = new Uint8Array(50000).map((_, i) => i % 256);
    expect(binaryToBytes(bytesToBinary(big))).toEqual(big);
  });
});
