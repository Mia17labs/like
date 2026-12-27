import { getWgTermView, setWgTermViewSlice, getWgMultiView, setWgMultiViewSlice } from '../../store/slices/misc-keys';
import { hmsEs } from '../sistema/dates';
interface _LiveRow { time?: unknown; msg?: unknown; cls?: unknown; live?: unknown }
function rowsOf(term?: string): _LiveRow[] {
  try {
    const v = (term === 'multi' ? getWgMultiView() : getWgTermView()) as unknown;
    return Array.isArray(v) ? (v as _LiveRow[]) : [];
  } catch {
    return [];
  }
}
function writeRows(term: string | undefined, rows: _LiveRow[]): void {
  try {
    if (term === 'multi') setWgMultiViewSlice(rows);
    else setWgTermViewSlice(rows);
  } catch { /* noop */ }
}
export function webGenLive(label?: string, term?: string): { onToken: (t: string) => void; done: () => void } {
    let acc = '';
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const flush = function (): void {
timer = null;
last = Date.now();
        try {
            const prev = rowsOf(term).filter(function (r) { return !(r && r.live); });
            const ts = hmsEs();
            const tail = acc.slice(-600);
prev.push({ time: ts, msg: (label || 'generando') + ' · ' + tail + '▍', cls: 'wg-line wg-live', live: true });
writeRows(term, prev);
        } catch { /* noop */ }
    };
    return {
onToken: function (t: string): void {
            try {
                if (typeof t === 'string' && t) acc += t;
                if (Date.now() - last >= 350) {
                    if (timer) { clearTimeout(timer); timer = null; }
flush();
                } else if (!timer) {
timer = setTimeout(flush, 350);
                }
            } catch { /* */ }
        },
done: function (): void {
            try {
                if (timer) { clearTimeout(timer); timer = null; }
writeRows(term, rowsOf(term).filter(function (r) { return !(r && r.live); }));
            } catch { /* noop */ }
        },
    };
}
