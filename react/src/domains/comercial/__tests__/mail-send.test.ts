import { describe, expect, it, beforeEach } from 'vitest';
import {
  cleanEmail, isValidEmail, mailtoHref, gmailHref, outlookHref, textToHtml, plainFull, openMailCompose, MAILTO_MAX,
} from '../mail-send';
import { getMailUi, __resetMailUiForTests } from '../../../store/slices/mailUi';

beforeEach(__resetMailUiForTests);

describe('mail-send: validación', () => {
  it('limpia espacios/ángulos y valida formato', () => {
    expect(cleanEmail(' <ana@bar.es> ')).toBe('ana@bar.es');
    expect(cleanEmail(undefined)).toBe('');
    expect(isValidEmail('ana@bar.es')).toBe(true);
    expect(isValidEmail('ana@bar')).toBe(false);
    expect(isValidEmail('Bar Pepe')).toBe(false);
    expect(isValidEmail('')).toBe(false);
  });
});

describe('mail-send: enlaces rellenados', () => {
  it('mailto lleva destinatario, asunto y cuerpo con CRLF codificado', () => {
    const r = mailtoHref('ana@bar.es', 'Hola & más', 'L1\nL2');
    expect(r.truncated).toBe(false);
    expect(r.href).toBe('mailto:ana@bar.es?subject=Hola%20%26%20m%C3%A1s&body=L1%0D%0AL2');
  });
  it('un cuerpo largo se recorta para caber y avisa con truncated', () => {
    const r = mailtoHref('ana@bar.es', 'S', 'x'.repeat(5000));
    expect(r.truncated).toBe(true);
    expect(r.href.length).toBeLessThanOrEqual(MAILTO_MAX);
    expect(decodeURIComponent(r.href)).toContain('…');
  });
  it('Gmail y Outlook abren el redactor con los campos', () => {
    const g = gmailHref('ana@bar.es', 'S', 'B').href;
    expect(g).toContain('mail.google.com/mail/?view=cm');
    expect(g).toContain('to=ana%40bar.es');
    expect(g).toContain('su=S');
    const o = outlookHref('ana@bar.es', 'S', 'B').href;
    expect(o).toContain('outlook.office.com/mail/deeplink/compose');
    expect(o).toContain('to=ana%40bar.es');
    expect(o).toContain('subject=S');
  });
});

describe('mail-send: texto → HTML', () => {
  it('escapa y convierte párrafos y saltos', () => {
    expect(textToHtml('Hola <b>\nlinea\n\nfin')).toBe('<p>Hola &lt;b&gt;<br>linea</p><p>fin</p>');
    expect(plainFull('S', 'B')).toBe('Asunto: S\n\nB');
    expect(plainFull('', 'B')).toBe('B');
  });
});

describe('mail-send: openMailCompose', () => {
  it('abre el borrador con el email del negocio y un texto editable', () => {
    openMailCompose({ id: 7, name: 'Bar Pepe', email: ' pepe@bar.es ' });
    expect(getMailUi().draft).toMatchObject({
      bizId: '7', bizName: 'Bar Pepe', to: 'pepe@bar.es', subject: 'Propuesta para Bar Pepe', origin: 'fila',
    });
    expect(getMailUi().draft?.body).toContain('Hola Bar Pepe');
  });
  it('Propuestas pasa su asunto, cuerpo y HTML', () => {
    openMailCompose({ id: 'a', name: 'B1' }, 'prop', { subject: 'Prop', body: 'Texto', html: '<p>Texto</p>' });
    expect(getMailUi().draft).toMatchObject({ to: '', subject: 'Prop', body: 'Texto', html: '<p>Texto</p>', origin: 'prop' });
  });
  it('sin negocio no abre nada', () => {
    openMailCompose(null);
    expect(getMailUi().draft).toBeNull();
  });
});
