import { getAllCities } from '../../core/cities';
export function buildRadarZoneOptions(selected: string, filterText: string) {
    const q = String(filterText || '').trim().toLowerCase();
    function match(label: string, val: string) {
        if (!q)
            return true;
        const s = (label + ' ' + val).toLowerCase();
        return s.indexOf(q) >= 0;
    }
    let citiesHtml = '';
    const CITIES_OPT = getAllCities();
    if (CITIES_OPT) {
Object.keys(CITIES_OPT).sort().forEach(function (city) {
            const cc = CITIES_OPT[city][0];
            const lab = city + ' (' + cc + ')';
            if (!match(lab + ' ' + city, city))
                return;
citiesHtml += '<option value="' + city + '"' + (selected === city ? ' selected' : '') + '>' + lab + '</option>';
        });
    }
    let html = '';
    if (citiesHtml)
html += '<optgroup label="Cities">' + citiesHtml + '</optgroup>';
    if (!html)
html = '<option value="">No matches</option>';
    return html;
}
