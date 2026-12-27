
import { useSyncExternalStore } from 'react';
import { getServerKeySnapshot, subscribeServerKeys } from './ai-edge';

export function useServerKey(prov?: string): boolean {
  const p = String(prov || '');
  return useSyncExternalStore(
    subscribeServerKeys,
    function () {
      return getServerKeySnapshot(p);
    },
    function () {
      return false;
    },
  );
}
