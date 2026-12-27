import { safeCatch } from '../../lib/utils';
export function dsErr(e: unknown, tag?: string) {
safeCatch(e, tag || "data-sources");
}
