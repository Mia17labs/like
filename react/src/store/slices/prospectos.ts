
import { useSyncExternalStore } from 'react';
import { mirrorS } from '../../lib/utils';
import { toast } from '../../lib/dom';
import type { BizItem } from './biz';

export interface ProspectItem extends BizItem {
    addedAt?: number;
    zone?: string;
}

export function prospectoToBiz(p: ProspectItem): BizItem {
    const { addedAt: _a, zone: _z, ...rest } = p;
    void _a;
    void _z;
    return rest;
}

export type Prospectos = ProspectItem[];

function norm(v: unknown): Prospectos {
    if (!Array.isArray(v)) return [];
    return v.slice() as Prospectos;
}

function readInitial(): Prospectos {
    try {
        const s = mirrorS();
        if (s && Array.isArray(s.prospectos)) return norm(s.prospectos);
    } catch { /* noop */ }
    return [];
}

let value: Prospectos = readInitial();
const listeners = new Set<() => void>();

function mirror(): void {
    try {
        const s = mirrorS();
        if (s) s.prospectos = value.slice();
    } catch { /* noop */ }
}

function notify(): void {
    listeners.forEach((fn) => {
        try {
            fn();
        } catch { /* noop */ }
    });
}

function same(a: Prospectos, b: Prospectos): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

export const PROSP_CAP = 400;

export function getProspectos(): Prospectos {
    return value.slice();
}

export function prospectoById(id?: string): ProspectItem | null {
    const k = String(id || '');
    const hit = value.find((p) => p && p.id === k);
    return hit || null;
}

export function setProspectosSlice(next: Prospectos): Prospectos {
    const v = norm(next);
    if (same(v, value)) {
        mirror();
        return getProspectos();
    }
    value = v;
    mirror();
    notify();
    return getProspectos();
}

function notifyCapReached(count: number): void {
    try {
        toast(`Lista de prospectos llena: ${count} ${count === 1 ? 'no se añadió' : 'no se añadieron'}`, 'warn');
    } catch { /* noop */ }
}

export function pushProspectosSlice(...items: ProspectItem[]): Prospectos {
    if (!items.length) {
        mirror();
        return getProspectos();
    }
    const have = new Set(value.map((p) => p && p.id));
    const fresh: ProspectItem[] = [];
    for (const it of items) {
        if (!it) continue;
        if (it.id && have.has(it.id)) continue;
        if (it.id) have.add(it.id);
        fresh.push(it);
    }
    const space = PROSP_CAP - value.length;
    if (space <= 0) {
        notifyCapReached(items.length);
        return getProspectos();
    }
    const accepted = fresh.slice(0, space);
    const rejected = fresh.length - accepted.length;
    if (!accepted.length) {
        if (rejected > 0) notifyCapReached(rejected);
        mirror();
        return getProspectos();
    }
    value = value.concat(accepted);
    mirror();
    notify();
    if (rejected > 0) notifyCapReached(rejected);
    return getProspectos();
}

export function patchProspectoSlice(id: string, patch: Partial<ProspectItem>): Prospectos {
    const k = String(id || '');
    if (!k || !patch || !Object.keys(patch).length) {
        mirror();
        return getProspectos();
    }
    value = value.map((p) => (p && p.id === k ? (Object.assign({}, p, patch) as ProspectItem) : p));
    mirror();
    notify();
    return getProspectos();
}

export function removeProspectosSlice(ids: string[]): Prospectos {
    const set = new Set((Array.isArray(ids) ? ids : []).map((x) => String(x || '')));
    if (!set.size) {
        mirror();
        return getProspectos();
    }
    const next = value.filter((p) => !(p && p.id && set.has(p.id)));
    if (same(next, value)) {
        mirror();
        return getProspectos();
    }
    value = next;
    mirror();
    notify();
    return getProspectos();
}

export function syncProspectosFromS(): Prospectos {
    try {
        const s = mirrorS();
        if (s && Array.isArray(s.prospectos)) {
            const cur = norm(s.prospectos);
            if (!same(cur, value)) {
                value = cur;
                notify();
            }
            return getProspectos();
        }
        if (s && !s.prospectos) {
            mirror();
            return getProspectos();
        }
    } catch { /* noop */ }
    return getProspectos();
}

export function subscribeProspectos(fn: () => void): () => void {
    listeners.add(fn);
    return () => {
        listeners.delete(fn);
    };
}

let snapHas = false;
let snapSrc: unknown = undefined;
let snapRef: Prospectos | undefined = undefined;

export function getProspectosSnapshot(): Prospectos {
    if (!snapHas || snapSrc !== value) {
        snapSrc = value;
        snapHas = true;
        snapRef = getProspectos();
    }
    return snapRef as Prospectos;
}

export function useProspectos(): Prospectos {
    return useSyncExternalStore(subscribeProspectos, getProspectosSnapshot, getProspectosSnapshot);
}

export function __resetProspectosForTests(seed?: Prospectos): void {
    value = norm(seed === undefined ? [] : seed);
    listeners.clear();
    mirror();
}
