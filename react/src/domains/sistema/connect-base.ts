import { geoPlacesKeyData, geoSourceOnData, placesKeyPresentData } from './connect-run';
export function geoPlacesKey() {
    return geoPlacesKeyData();
}

export function placesKeyPresent() {
    return placesKeyPresentData();
}
export function geoSourceOn(id?: unknown) {
    return geoSourceOnData(id as string);
}
