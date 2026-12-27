
export function buildOverpassQuery(radiusM: number, lat: number, lng: number) {
    const r = Math.max(50, Math.min(50000, Math.round(Number(radiusM) || 1000)));
    const around = r + ',' + Number(lat).toFixed(6) + ',' + Number(lng).toFixed(6);
    return '[out:json][timeout:60];('
        + 'node["name"]["shop"](around:' + around + ');way["name"]["shop"](around:' + around + ');'
        + 'node["name"]["amenity"~"restaurant|cafe|bar|pub|fast_food|ice_cream|dentist|doctors|veterinary|pharmacy|clinic|hospital|bank|fuel|parking|car_wash"](around:' + around + ');'
        + 'node["name"]["craft"~"hairdresser|electrician|plumber|carpenter|painter|photographer"](around:' + around + ');'
        + 'node["name"]["office"~"estate_agent|accountant|lawyer|insurance|travel_agent|it"](around:' + around + ');'
        + 'node["name"]["leisure"](around:' + around + ');way["name"]["leisure"](around:' + around + ');'
        + 'node["name"]["tourism"](around:' + around + ');way["name"]["tourism"](around:' + around + ');'
        + ');out center 400;';
}

export function buildOverpassQueryExtra(radiusM: number, lat: number, lng: number) {
    const r = Math.max(50, Math.min(50000, Math.round(Number(radiusM) || 1000)));
    const around = r + ',' + Number(lat).toFixed(6) + ',' + Number(lng).toFixed(6);
    return '[out:json][timeout:60];('
        + 'node["name"]["leisure"](around:' + around + ');way["name"]["leisure"](around:' + around + ');'
        + 'node["name"]["tourism"](around:' + around + ');way["name"]["tourism"](around:' + around + ');'
        + 'node["name"]["amenity"~"bank|fuel|parking|car_wash|ice_cream|clinic|hospital|pharmacy"](around:' + around + ');'
        + 'node["name"]["craft"~"carpenter|painter|photographer|electrician|plumber"](around:' + around + ');'
        + 'node["name"]["office"~"insurance|travel_agent|it|lawyer|accountant|estate_agent"](around:' + around + ');'
        + ');out center 400;';
}
