import { esc } from '../../lib/dom';
export const emptyMsg = (t?: string) => '<p class="empty">' + t + '</p>';

export const pill = (_p?: unknown) => '<span class="pill pill-nd" title="Sin medición real disponible">N/A</span>';

export const flag = (c?: string | null) => ('<span class="flag">' + esc(c || '?') + '</span>');
