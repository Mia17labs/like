
import { esc } from '../../lib/dom';
import { openMailUi, type MailOrigin } from '../../store/slices/mailUi';

export const MAILTO_MAX = 1900;
export const WEBMAIL_MAX = 6000;

export function cleanEmail(s?: unknown): string {
  return String(s == null ? '' : s).replace(/[\s<>"']/g, '');
}

export function isValidEmail(s?: unknown): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(cleanEmail(s));
}

function encBody(body: string): string {
  return encodeURIComponent(body.replace(/\r?\n/g, '\r\n'));
}

function fit(build: (body: string) => string, body: string, max: number): { href: string; truncated: boolean } {
  let href = build(body);
  if (href.length <= max) return { href, truncated: false };
  let cut = body;
  while (cut.length > 0 && href.length > max) {
    cut = cut.slice(0, Math.floor(cut.length * 0.85));
    href = build(cut.trimEnd() + '…');
  }
  return { href, truncated: true };
}

export function mailtoHref(to: string, subject: string, body: string): { href: string; truncated: boolean } {
  const addr = cleanEmail(to);
  return fit((b) => 'mailto:' + addr + '?subject=' + encodeURIComponent(subject || '') + '&body=' + encBody(b), body || '', MAILTO_MAX);
}

export function gmailHref(to: string, subject: string, body: string): { href: string; truncated: boolean } {
  const addr = encodeURIComponent(cleanEmail(to));
  return fit((b) => 'https://mail.google.com/mail/?view=cm&fs=1&to=' + addr + '&su=' + encodeURIComponent(subject || '') + '&body=' + encBody(b), body || '', WEBMAIL_MAX);
}

export function outlookHref(to: string, subject: string, body: string): { href: string; truncated: boolean } {
  const addr = encodeURIComponent(cleanEmail(to));
  return fit((b) => 'https://outlook.office.com/mail/deeplink/compose?to=' + addr + '&subject=' + encodeURIComponent(subject || '') + '&body=' + encBody(b), body || '', WEBMAIL_MAX);
}

export function textToHtml(body: string): string {
  return String(body || '')
    .split(/\n{2,}/)
    .map((p) => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>')
    .join('');
}

export function plainFull(subject: string, body: string): string {
  return (subject ? 'Asunto: ' + subject + '\n\n' : '') + (body || '');
}

export function openMailCompose(t: { id?: unknown; name?: unknown; email?: unknown } | null | undefined, origin: MailOrigin = 'fila', extra?: { subject?: string; body?: string; html?: string }): void {
  if (!t) return;
  const name = String(t.name || '').trim();
  openMailUi({
    bizId: String(t.id || ''),
    bizName: name,
    to: cleanEmail(t.email),
    subject: extra?.subject ?? (name ? 'Propuesta para ' + name : ''),
    body: extra?.body ?? ('Hola' + (name ? ' ' + name : '') + ',\n\n\n\nUn saludo.'),
    html: extra?.html || '',
    origin,
  });
}
