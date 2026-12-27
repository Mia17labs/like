
import { getConn, syncConnFromS } from '../../store/slices/conn';
import { setAiConnStatus } from '../../store/slices/aiUi';
import { toast } from '../../lib/dom';
import { subscribeServerKeys } from '../../lib/ai-edge';
import { placesKeyPresentData, toggleGeoSourceData } from './connect-run';
import { storeDel, storeGet, storeSet } from '../../lib/persist';

const TOAST_ONCE_KEY = 'mialike.placesAutoToast';
let toastedHere = false;

export function __resetPlacesToastForTests(): void {
  toastedHere = false;
  storeDel(TOAST_ONCE_KEY);
}

export function shouldAutoConnectPlaces(present: boolean, geoPlaces: boolean): boolean {
  return !!present && !geoPlaces;
}

export function autoConnectPlacesData(): boolean {
  try {
    syncConnFromS();
    const present = placesKeyPresentData();
    const conn = getConn();
    
    if (conn.geoPlacesOff === true) return false;
    const geoPlaces = conn.geoPlaces === true;
    if (!shouldAutoConnectPlaces(present, geoPlaces)) return false;
    const r = toggleGeoSourceData('places', true);
    if (!r || !r.ok) return false;
    try {
      setAiConnStatus('google', 'Places en Vault (conectado)', 'key-status ok');
    } catch {
      /* noop */
    }
    if (!toastedHere && storeGet(TOAST_ONCE_KEY, '') !== '1') {
      toastedHere = true;
      storeSet(TOAST_ONCE_KEY, '1');
      try {
        toast('Google Places conectado (clave del servidor)', 'ok', 'google');
      } catch {
        /* noop */
      }
    }
    return true;
  } catch {
    return false;
  }
}

subscribeServerKeys(function () {
  try {
    autoConnectPlacesData();
  } catch {
    /* noop */
  }
});
