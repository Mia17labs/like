import { useSyncExternalStore } from 'react';

export interface ScanUiState {
badge: string;
btnText: string;
btnDis: boolean;
stopDis: boolean;
stopHid: boolean;
title: string;
hint: string;
done: string;
pct: number;
loadOn: boolean;
}

const DEFAULTS: ScanUiState = {
badge: 'STANDBY',
btnText: 'Scan zone',
btnDis: false,
stopDis: true,
stopHid: true,
title: 'Ready',
hint: 'Idle — configure zone and press Scan',
done: '0/0',
pct: 5,
loadOn: false,
};

let value: ScanUiState = { ...DEFAULTS };
const listeners = new Set<() => void>();

function notify(): void {
listeners.forEach((fn) => {
    try {
fn();
    } catch {
      /* noop */
    }
  });
}

function subscribe(fn: () => void): () => void {
listeners.add(fn);
  return () => {
listeners.delete(fn);
  };
}

function snapshot(): ScanUiState {
  return value;
}

export function getScanUi(): ScanUiState {
  return { ...value };
}

export function setScanUiSlice(patch: Partial<ScanUiState>): void {
  const v = { ...value, ...(patch || {}) };
  const k = Object.keys(v) as Array<keyof ScanUiState>;
  for (const key of k) {
    if (v[key] !== value[key]) {
value = v;
notify();
      return;
    }
  }
}

export function resetScanUiSlice(): void {
value = { ...DEFAULTS };
notify();
}

export function useScanUi(): ScanUiState {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function __resetScanUiForTests(seed?: Partial<ScanUiState>): void {
value = { ...DEFAULTS, ...(seed || {}) };
notify();
}
